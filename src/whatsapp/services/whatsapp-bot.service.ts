import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  TenantAiProfile,
  WhatsappTenant,
} from '../../tenants/entities/whatsapp-tenant.entity';
import { TenantsService } from '../../tenants/tenants.service';
import {
  WhatsappChatMessage,
  WhatsappSession,
  WhatsappSessionStatus,
} from '../entities/whatsapp-session.entity';
import {
  WhatsappContactProfile,
  WhatsappIncomingMessage,
  WhatsappWebhookPayload,
} from '../interfaces/whatsapp-cloud-webhook.interface';
import { WhatsappAiService } from './whatsapp-ai.service';
import { WhatsappCloudApiService } from './whatsapp-cloud-api.service';
import { WhatsappNotificationService } from './whatsapp-notification.service';
import { WhatsappRouterService } from './whatsapp-router.service';

const MAX_HISTORY_MESSAGES = 30;
const MEDIA_TYPES = new Set(['image', 'audio', 'document', 'video']);

@Injectable()
export class WhatsappBotService {
  private readonly logger = new Logger(WhatsappBotService.name);

  constructor(
    @InjectRepository(WhatsappSession)
    private readonly sessionRepo: Repository<WhatsappSession>,
    private readonly tenantsService: TenantsService,
    private readonly routerService: WhatsappRouterService,
    private readonly aiService: WhatsappAiService,
    private readonly cloudApiService: WhatsappCloudApiService,
    private readonly notificationService: WhatsappNotificationService,
  ) {}

  async handleIncomingWebhook(payload: WhatsappWebhookPayload): Promise<void> {
    const entries = payload.entry || [];

    for (const entry of entries) {
      for (const change of entry.changes || []) {
        const value = change.value;
        if (!value?.messages?.length) {
          continue;
        }

        const phoneNumberId = value.metadata?.phone_number_id;
        const tenant =
          await this.tenantsService.resolveTenantByPhoneNumberId(phoneNumberId);

        if (!tenant) {
          this.logger.warn(
            `No active tenant configured for phone_number_id="${phoneNumberId || 'unknown'}"`,
          );
          continue;
        }

        const contacts = value.contacts || [];
        for (const incoming of value.messages) {
          await this.processMessageForTenant(tenant, incoming, contacts);
        }
      }
    }
  }

  async findSessions(tenantId?: string, limit = 50): Promise<WhatsappSession[]> {
    return this.sessionRepo.find({
      where: tenantId ? { tenantId } : {},
      order: { lastInteractionAt: 'DESC' },
      take: limit,
    });
  }

  async resetSession(sessionId: string): Promise<WhatsappSession> {
    const session = await this.sessionRepo.findOne({ where: { id: sessionId } });
    if (!session) {
      throw new NotFoundException(`Session "${sessionId}" not found`);
    }

    session.activeProfileId = null;
    session.status = WhatsappSessionStatus.ACTIVE_BOT;
    session.handoffAt = null;
    session.leadSummary = null;
    session.lastInteractionAt = new Date();
    return this.sessionRepo.save(session);
  }

  private async processMessageForTenant(
    tenant: WhatsappTenant,
    message: WhatsappIncomingMessage,
    contacts: WhatsappContactProfile[],
  ): Promise<void> {
    const phone = this.normalizePhone(message.from || '');
    if (!phone) {
      return;
    }

    const now = new Date();
    const contactName = this.resolveContactName(phone, contacts);
    const { text, buttonId, isMedia, mediaType } =
      this.extractMessageData(message);

    let session = await this.sessionRepo.findOne({
      where: { tenantId: tenant.id, phoneNumber: phone },
    });

    if (!session) {
      session = this.sessionRepo.create({
        tenantId: tenant.id,
        phoneNumber: phone,
        contactName,
        activeProfileId: null,
        status: WhatsappSessionStatus.ACTIVE_BOT,
        messages: [],
        leadSummary: null,
        handoffAt: null,
        lastInteractionAt: now,
      });
    } else if (contactName && !session.contactName) {
      session.contactName = contactName;
    }

    if (session.status === WhatsappSessionStatus.HUMAN_HANDOFF) {
      const ttlHours = tenant.handoffTtlHours || 24;
      const refDate =
        session.lastInteractionAt || session.handoffAt || session.updatedAt;
      const elapsedHours =
        (now.getTime() - new Date(refDate).getTime()) / (1000 * 60 * 60);

      if (elapsedHours < ttlHours) {
        const archivedText = isMedia
          ? `[${mediaType}] ${text}`.trim()
          : text || `[${mediaType}]`;
        session.messages = this.appendMessage(
          session.messages,
          'user',
          archivedText,
          now,
        );
        session.lastInteractionAt = now;
        await this.sessionRepo.save(session);
        return;
      }

      session.status = WhatsappSessionStatus.ACTIVE_BOT;
      session.activeProfileId = null;
      session.handoffAt = null;
    }

    if (isMedia) {
      const mediaProfile = this.resolveProfileForMedia(tenant, session, text);
      const userEntry = text
        ? `[${mediaType}] ${text}`
        : `[${mediaType} recibido]`;
      const reply =
        '¡Recibí tu archivo! Ya le avisé al equipo para que lo revise personalmente y te responda por acá en breve.';

      await this.handoffImmediate(
        tenant,
        session,
        mediaProfile?.name || tenant.name,
        userEntry,
        reply,
        now,
      );
      return;
    }

    if (!text && !buttonId) {
      return;
    }

    const route = this.routerService.routeIncomingMessage(
      tenant,
      session.activeProfileId,
      session.status,
      text,
      buttonId,
    );

    if (!route.profile) {
      if (route.wantsHuman) {
        await this.handoffImmediate(
          tenant,
          session,
          tenant.name,
          text,
          '¡Claro! Ya le avisé a un asesor para que tome la conversación y te responda personalmente en breve.',
          now,
        );
        return;
      }

      session.status = WhatsappSessionStatus.AWAITING_PROFILE;
      session.messages = this.appendMessage(session.messages, 'user', text, now);
      session.messages = this.appendMessage(
        session.messages,
        'assistant',
        tenant.welcomeBody,
        now,
      );
      session.lastInteractionAt = now;
      await this.sessionRepo.save(session);

      const options = (tenant.profiles || []).map((p) => ({
        id: `profile:${p.id}`,
        title: p.buttonTitle,
      }));

      await this.cloudApiService.sendInteractiveOptions(
        tenant,
        phone,
        tenant.welcomeBody,
        options,
        tenant.welcomeFooter,
      );
      return;
    }

    const activeProfile = route.profile;
    session.activeProfileId = activeProfile.id;

    if (route.isPreFilledForm) {
      const formReply =
        `¡Recibimos los datos de tu consulta para *${activeProfile.name}*! 🙌\n\n` +
        'El equipo ya está revisando tu solicitud y te responde por acá en breve para avanzar.';
      await this.handoffImmediate(
        tenant,
        session,
        activeProfile.name,
        text,
        formReply,
        now,
      );
      return;
    }

    if (route.selectedViaButton) {
      session.status = WhatsappSessionStatus.ACTIVE_BOT;
      session.messages = this.appendMessage(
        session.messages,
        'user',
        text || buttonId || activeProfile.name,
        now,
      );
      session.messages = this.appendMessage(
        session.messages,
        'assistant',
        activeProfile.initialGreeting,
        now,
      );
      session.lastInteractionAt = now;
      await this.sessionRepo.save(session);

      await this.cloudApiService.sendTextMessage(
        tenant,
        phone,
        activeProfile.initialGreeting,
      );
      return;
    }

    if (route.wantsHuman) {
      await this.handoffImmediate(
        tenant,
        session,
        activeProfile.name,
        text,
        '¡Perfecto! Ya le avisé a un asesor para que tome el chat y te atienda personalmente en breve.',
        now,
      );
      return;
    }

    session.messages = this.appendMessage(session.messages, 'user', text, now);
    const aiReply = await this.aiService.generateReply(
      tenant,
      activeProfile,
      session.messages,
    );

    session.messages = this.appendMessage(
      session.messages,
      'assistant',
      aiReply.replyText,
      now,
    );
    session.lastInteractionAt = now;

    await this.cloudApiService.sendTextMessage(tenant, phone, aiReply.replyText);

    if (aiReply.handoffReady) {
      await this.finalizeHandoff(tenant, session, activeProfile.name, now);
    } else {
      session.status = WhatsappSessionStatus.ACTIVE_BOT;
      await this.sessionRepo.save(session);
    }
  }

  private resolveProfileForMedia(
    tenant: WhatsappTenant,
    session: WhatsappSession,
    caption: string,
  ): TenantAiProfile | null {
    if (session.activeProfileId) {
      const existing = tenant.profiles.find(
        (p) => p.id === session.activeProfileId,
      );
      if (existing) return existing;
    }

    if (caption) {
      const route = this.routerService.routeIncomingMessage(
        tenant,
        null,
        session.status,
        caption,
      );
      if (route.profile) {
        session.activeProfileId = route.profile.id;
        return route.profile;
      }
    }

    return tenant.profiles[0] || null;
  }

  private async handoffImmediate(
    tenant: WhatsappTenant,
    session: WhatsappSession,
    profileName: string,
    userText: string,
    replyText: string,
    now: Date,
  ): Promise<void> {
    session.messages = this.appendMessage(
      session.messages,
      'user',
      userText,
      now,
    );
    session.messages = this.appendMessage(
      session.messages,
      'assistant',
      replyText,
      now,
    );
    session.lastInteractionAt = now;

    await this.cloudApiService.sendTextMessage(
      tenant,
      session.phoneNumber,
      replyText,
    );
    await this.finalizeHandoff(tenant, session, profileName, now);
  }

  private async finalizeHandoff(
    tenant: WhatsappTenant,
    session: WhatsappSession,
    profileName: string,
    now: Date,
  ): Promise<void> {
    const summary = this.buildLeadSummary(session, profileName);
    session.status = WhatsappSessionStatus.HUMAN_HANDOFF;
    session.handoffAt = now;
    session.leadSummary = summary;
    const saved = await this.sessionRepo.save(session);

    await this.notificationService.notifyHandoff(
      tenant,
      saved,
      profileName,
      summary,
    );
  }

  private buildLeadSummary(
    session: WhatsappSession,
    profileName: string,
  ): string {
    const recent = session.messages
      .slice(-8)
      .map(
        (m) =>
          `${m.role === 'user' ? 'Cliente' : 'Bot'}: ${m.content.replace(/\n+/g, ' ')}`,
      )
      .join('\n');

    return [
      `🔔 *Nuevo Handoff WhatsApp (${profileName})*`,
      `• *Cliente:* ${session.contactName || 'Sin nombre'}`,
      `• *Teléfono:* +${session.phoneNumber}`,
      `• *Chat directo:* https://wa.me/${session.phoneNumber}`,
      '',
      '*Últimos mensajes:*',
      recent || 'Sin historial previo.',
    ].join('\n');
  }

  private extractMessageData(message: WhatsappIncomingMessage): {
    text: string;
    buttonId?: string;
    isMedia: boolean;
    mediaType: string;
  } {
    const mediaType = message.type || 'text';

    if (mediaType === 'text') {
      return {
        text: message.text?.body?.trim() || '',
        isMedia: false,
        mediaType,
      };
    }

    if (mediaType === 'interactive') {
      const btn = message.interactive?.button_reply;
      const list = message.interactive?.list_reply;
      return {
        text: (btn?.title || list?.title || '').trim(),
        buttonId: btn?.id || list?.id,
        isMedia: false,
        mediaType,
      };
    }

    if (mediaType === 'button') {
      return {
        text: (message.button?.text || '').trim(),
        buttonId: message.button?.payload,
        isMedia: false,
        mediaType,
      };
    }

    if (MEDIA_TYPES.has(mediaType)) {
      const caption =
        message.image?.caption ||
        message.document?.caption ||
        message.video?.caption ||
        message.document?.filename ||
        '';
      return {
        text: caption.trim(),
        isMedia: true,
        mediaType,
      };
    }

    return {
      text: '',
      isMedia: false,
      mediaType,
    };
  }

  private resolveContactName(
    normalizedPhone: string,
    contacts: WhatsappContactProfile[],
  ): string | null {
    const matched = contacts.find(
      (c) => this.normalizePhone(c.wa_id || '') === normalizedPhone,
    );
    const name = matched?.profile?.name || contacts[0]?.profile?.name || null;
    return name ? name.trim() : null;
  }

  private appendMessage(
    existing: WhatsappChatMessage[] | undefined,
    role: 'user' | 'assistant',
    content: string,
    now: Date,
  ): WhatsappChatMessage[] {
    const history = Array.isArray(existing) ? [...existing] : [];
    history.push({
      role,
      content,
      timestamp: now.toISOString(),
    });
    return history.slice(-MAX_HISTORY_MESSAGES);
  }

  private normalizePhone(phone: string): string {
    return (phone || '').replace(/[^0-9]/g, '');
  }
}
