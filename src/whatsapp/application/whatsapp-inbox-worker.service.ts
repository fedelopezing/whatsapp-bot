import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { parseCommaSeparatedList } from '../../common/utils/env.util';
import { normalizePhone } from '../../common/utils/text.util';
import {
  NewOutboundEffectRecord,
  WhatsappOutboundEffect,
} from '../domain/models/whatsapp-outbound-effect.model';
import { WhatsappTenantConfig } from '../domain/models/whatsapp-tenant-config.model';
import {
  WHATSAPP_INBOUND_EVENT_REPOSITORY,
  WhatsappInboundEventRepositoryPort,
} from '../domain/ports/inbound-event-repository.port';
import {
  ChannelDeliveryResult,
  WHATSAPP_NOTIFICATION_PORT,
  WhatsappNotificationPort,
} from '../domain/ports/notification.port';
import {
  WHATSAPP_OUTBOUND_EFFECT_REPOSITORY,
  WhatsappOutboundEffectRepositoryPort,
} from '../domain/ports/outbound-effect-repository.port';
import {
  WHATSAPP_TENANT_LOOKUP_PORT,
  WhatsappTenantLookupPort,
} from '../domain/ports/tenant-lookup.port';
import { TurnHandoffOutput, WhatsappBotService } from './whatsapp-bot.service';

const INBOUND_LEASE_MS = 90_000;
const MAX_INBOUND_ATTEMPTS = 5;
const MAX_OUTBOUND_ATTEMPTS = 5;
const OUTBOUND_BATCH_SIZE = 10;
const DEFAULT_POLL_MS = 1_000;

@Injectable()
export class WhatsappInboxWorkerService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(WhatsappInboxWorkerService.name);
  private pollTimer: NodeJS.Timeout | null = null;
  private isTickRunning = false;

  constructor(
    @Inject(WHATSAPP_INBOUND_EVENT_REPOSITORY)
    private readonly inboundRepo: WhatsappInboundEventRepositoryPort,
    @Inject(WHATSAPP_OUTBOUND_EFFECT_REPOSITORY)
    private readonly outboundRepo: WhatsappOutboundEffectRepositoryPort,
    @Inject(WHATSAPP_TENANT_LOOKUP_PORT)
    private readonly tenantLookup: WhatsappTenantLookupPort,
    @Inject(WHATSAPP_NOTIFICATION_PORT)
    private readonly notificationPort: WhatsappNotificationPort,
    private readonly botService: WhatsappBotService,
    private readonly configService: ConfigService,
  ) {}

  onModuleInit(): void {
    const enabled =
      this.configService.get<string>('WHATSAPP_WORKER_ENABLED') !== 'false';
    if (!enabled) {
      return;
    }

    const rawPollMs = Number(
      this.configService.get<string>('WHATSAPP_WORKER_POLL_MS'),
    );
    const pollMs =
      Number.isFinite(rawPollMs) && rawPollMs >= 200
        ? rawPollMs
        : DEFAULT_POLL_MS;

    this.pollTimer = setInterval(() => {
      this.runTick().catch((error: unknown) => {
        this.logger.error(
          'Unexpected worker tick failure',
          error instanceof Error ? error.stack : String(error),
        );
      });
    }, pollMs);
    this.pollTimer.unref?.();
  }

  onModuleDestroy(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  async runTick(): Promise<void> {
    if (this.isTickRunning) {
      return;
    }

    this.isTickRunning = true;
    try {
      while (await this.processNextInboundEvent()) {
        // Drain ready inbound events sequentially per worker tick
      }
      await this.processPendingOutboundEffects();
    } finally {
      this.isTickRunning = false;
    }
  }

  async processNextInboundEvent(now: Date = new Date()): Promise<boolean> {
    const event = await this.inboundRepo.claimNextReadyEvent(
      now,
      INBOUND_LEASE_MS,
    );
    if (!event) {
      return false;
    }

    try {
      const tenant = await this.tenantLookup.findById(event.tenantId);
      if (!tenant || !tenant.isActive) {
        this.logger.warn(
          `Skipped inbound event ${event.id}: tenant ${event.tenantId} inactive or missing`,
        );
        await this.inboundRepo.markCompleted(event.id);
        return true;
      }

      const result = await this.botService.processInboundEvent(
        tenant,
        event,
        now,
      );

      if (result.handoff) {
        const effects = this.buildHandoffEffects(
          event.id,
          tenant,
          result.handoff,
        );
        if (effects.length > 0) {
          await this.outboundRepo.enqueueBatchIgnoreDuplicates(effects);
        }
      }

      await this.inboundRepo.markCompleted(event.id);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(
        `Inbound event ${event.id} processing failed (attempt ${event.attempts + 1}): ${message}`,
      );

      if (event.attempts + 1 >= MAX_INBOUND_ATTEMPTS) {
        await this.inboundRepo.markFailed(event.id);
      } else {
        const backoffMs = this.computeBackoffMs(event.attempts);
        await this.inboundRepo.releaseForRetry(
          event.id,
          new Date(now.getTime() + backoffMs),
        );
      }
      return false;
    }
  }

  async processPendingOutboundEffects(now: Date = new Date()): Promise<number> {
    const effects = await this.outboundRepo.claimReadyEffects(
      now,
      OUTBOUND_BATCH_SIZE,
    );
    if (effects.length === 0) {
      return 0;
    }

    for (const effect of effects) {
      await this.dispatchSingleEffect(effect, now);
    }

    return effects.length;
  }

  private async dispatchSingleEffect(
    effect: WhatsappOutboundEffect,
    now: Date,
  ): Promise<void> {
    const tenantId =
      typeof effect.payload.tenantId === 'string'
        ? effect.payload.tenantId
        : undefined;
    if (!tenantId) {
      await this.outboundRepo.markFailed(effect.id);
      return;
    }

    const tenant = await this.tenantLookup.findById(tenantId);
    if (!tenant) {
      await this.outboundRepo.markFailed(effect.id);
      return;
    }

    const result = await this.executeChannelDelivery(tenant, effect);
    if (result.status === 'sent') {
      await this.outboundRepo.markSent(
        effect.id,
        result.providerReference ?? null,
      );
      return;
    }

    if (result.status === 'uncertain') {
      this.logger.warn(
        `Outbound effect ${effect.id} (${effect.channel}) ended with uncertain timeout; awaiting reconciliation`,
      );
      await this.outboundRepo.markUncertain(effect.id);
      return;
    }

    if (effect.attempts + 1 >= MAX_OUTBOUND_ATTEMPTS) {
      await this.outboundRepo.markFailed(effect.id);
      return;
    }

    const backoffMs = this.computeBackoffMs(effect.attempts);
    await this.outboundRepo.scheduleRetry(
      effect.id,
      new Date(now.getTime() + backoffMs),
    );
  }

  private async executeChannelDelivery(
    tenant: WhatsappTenantConfig,
    effect: WhatsappOutboundEffect,
  ): Promise<ChannelDeliveryResult> {
    const summary =
      typeof effect.payload.summary === 'string' ? effect.payload.summary : '';

    if (effect.channel === 'email') {
      const contactName =
        typeof effect.payload.contactName === 'string'
          ? effect.payload.contactName
          : null;
      const phoneNumber =
        typeof effect.payload.phoneNumber === 'string'
          ? effect.payload.phoneNumber
          : '';
      const profileName =
        typeof effect.payload.profileName === 'string'
          ? effect.payload.profileName
          : tenant.name;

      return this.notificationPort.sendEmailAlert(
        tenant,
        effect.recipient,
        contactName,
        phoneNumber,
        profileName,
        summary,
      );
    }

    return this.notificationPort.sendWhatsappAlert(
      tenant,
      effect.recipient,
      summary,
    );
  }

  private buildHandoffEffects(
    inboundEventId: string,
    tenant: WhatsappTenantConfig,
    handoff: TurnHandoffOutput,
  ): NewOutboundEffectRecord[] {
    const effects: NewOutboundEffectRecord[] = [];
    const basePayload = {
      tenantId: tenant.id,
      sessionId: handoff.session.id,
      contactName: handoff.session.contactName,
      phoneNumber: handoff.session.phoneNumber,
      profileName: handoff.profileName,
      reason: handoff.reason,
      summary: handoff.summary,
    };

    const emailRecipients = tenant.notificationEmails?.length
      ? tenant.notificationEmails.filter(Boolean)
      : parseCommaSeparatedList(this.configService.get<string>('EMAIL_TO'));

    for (const email of new Set(emailRecipients)) {
      effects.push({
        inboundEventId,
        purpose: 'handoff_alert',
        channel: 'email',
        recipient: email,
        payload: basePayload,
      });
    }

    const adminPhone = normalizePhone(
      tenant.notificationWhatsapp ||
        this.configService.get<string>('WHATSAPP_ADMIN_PHONE') ||
        '',
    );
    const senderPhone = normalizePhone(tenant.displayPhoneNumber);

    if (
      adminPhone &&
      adminPhone !== handoff.session.phoneNumber &&
      adminPhone !== senderPhone
    ) {
      effects.push({
        inboundEventId,
        purpose: 'handoff_alert',
        channel: 'whatsapp',
        recipient: adminPhone,
        payload: basePayload,
      });
    }

    return effects;
  }

  private computeBackoffMs(attempts: number): number {
    return Math.min(60_000, 1_000 * 2 ** Math.max(0, attempts));
  }
}
