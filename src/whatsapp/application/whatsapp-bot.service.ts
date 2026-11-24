import { Inject, Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { normalizePhone } from '../../common/utils/text.util';
import { SessionNotFoundError } from '../domain/errors/whatsapp.errors';
import {
  WhatsappContactProfile,
  WhatsappInboundEvent,
  WhatsappIncomingMessage,
  WhatsappWebhookPayload,
} from '../domain/models/whatsapp-inbound.model';
import {
  WhatsappChatMessage,
  WhatsappSession,
  WhatsappSessionStatus,
} from '../domain/models/whatsapp-session.model';
import {
  WhatsappTenantConfig,
  WhatsappTenantProfile,
} from '../domain/models/whatsapp-tenant-config.model';
import {
  PilotProfile,
  WHATSAPP_AI_PROVIDER_PORT,
  WhatsappAiProviderPort,
} from '../domain/ports/ai-provider.port';
import {
  WHATSAPP_CLOUD_API_PORT,
  WhatsappCloudApiPort,
} from '../domain/ports/cloud-api.port';
import {
  WHATSAPP_NOTIFICATION_PORT,
  WhatsappNotificationPort,
} from '../domain/ports/notification.port';
import {
  WHATSAPP_SESSION_REPOSITORY,
  WhatsappSessionRepositoryPort,
} from '../domain/ports/session-repository.port';
import {
  WHATSAPP_TENANT_LOOKUP_PORT,
  WhatsappTenantLookupPort,
} from '../domain/ports/tenant-lookup.port';
import {
  buildDeterministicPilotReply,
  buildPilotTurnDirective,
  commercialAnswer,
  getPilotProfile,
  mergeQualification,
  missingQualification,
} from '../domain/services/whatsapp-profile-qualification.domain';
import { WhatsappRouterDomain } from '../domain/services/whatsapp-router.domain';

const MAX_HISTORY_MESSAGES = 30;
const MEDIA_TYPES = new Set(['image', 'audio', 'document', 'video']);

export interface TurnHandoffOutput {
  session: WhatsappSession;
  profileName: string;
  summary: string;
  reason: string;
}

export interface ProcessTurnResult {
  handoff?: TurnHandoffOutput;
}

@Injectable()
export class WhatsappBotService {
  private readonly logger = new Logger(WhatsappBotService.name);
  private readonly routerDomain = new WhatsappRouterDomain();

  constructor(
    @Inject(WHATSAPP_SESSION_REPOSITORY)
    private readonly sessionRepo: WhatsappSessionRepositoryPort,
    @Inject(WHATSAPP_TENANT_LOOKUP_PORT)
    private readonly tenantLookup: WhatsappTenantLookupPort,
    @Inject(WHATSAPP_AI_PROVIDER_PORT)
    private readonly aiProvider: WhatsappAiProviderPort,
    @Inject(WHATSAPP_CLOUD_API_PORT)
    private readonly cloudApi: WhatsappCloudApiPort,
    @Inject(WHATSAPP_NOTIFICATION_PORT)
    private readonly notificationPort: WhatsappNotificationPort,
  ) {}

  async handleIncomingWebhook(
    payload: WhatsappWebhookPayload,
    now: Date = new Date(),
  ): Promise<void> {
    const entries = payload.entry || [];

    for (const entry of entries) {
      for (const change of entry.changes || []) {
        const value = change.value;
        if (!value?.messages?.length) {
          continue;
        }

        const phoneNumberId = value.metadata?.phone_number_id;
        const tenant =
          await this.tenantLookup.resolveActiveByPhoneNumberId(phoneNumberId);

        if (!tenant) {
          this.logger.warn(
            `No active tenant configured for phone_number_id="${phoneNumberId || 'unknown'}"`,
          );
          continue;
        }

        const contacts = value.contacts || [];
        for (const incoming of value.messages) {
          const result = await this.processMessageForTenant(
            tenant,
            incoming,
            contacts,
            now,
          );
          if (result.handoff) {
            await this.notificationPort.notifyHandoff(
              tenant,
              result.handoff.session,
              result.handoff.profileName,
              result.handoff.summary,
            );
          }
        }
      }
    }
  }

  async processInboundEvent(
    tenant: WhatsappTenantConfig,
    event: WhatsappInboundEvent,
    now: Date = new Date(),
  ): Promise<ProcessTurnResult> {
    const contacts: WhatsappContactProfile[] = event.payload.contactName
      ? [
          {
            wa_id: event.phoneNumber,
            profile: { name: event.payload.contactName },
          },
        ]
      : [];

    return this.processMessageForTenant(
      tenant,
      event.payload.message,
      contacts,
      now,
    );
  }

  async findSessions(
    tenantId?: string,
    limit = 50,
  ): Promise<WhatsappSession[]> {
    return this.sessionRepo.findRecent(tenantId, limit);
  }

  async resetSession(sessionId: string): Promise<WhatsappSession> {
    const session = await this.sessionRepo.findById(sessionId);
    if (!session) {
      throw new SessionNotFoundError(sessionId);
    }

    session.activeProfileId = null;
    session.profileContext = null;
    session.status = WhatsappSessionStatus.ACTIVE_BOT;
    session.handoffAt = null;
    session.handoffReason = null;
    session.leadSummary = null;
    session.lastInteractionAt = new Date();
    return this.sessionRepo.save(session);
  }

  private async processMessageForTenant(
    tenant: WhatsappTenantConfig,
    message: WhatsappIncomingMessage,
    contacts: WhatsappContactProfile[],
    now: Date,
  ): Promise<ProcessTurnResult> {
    const phone = normalizePhone(message.from || '');
    if (!phone) {
      return {};
    }

    const contactName = this.resolveContactName(phone, contacts);
    const { text, buttonId, isMedia, mediaType } =
      this.extractMessageData(message);

    const session = await this.loadOrCreateSession(
      tenant.id,
      phone,
      contactName,
      now,
    );

    if (session.status === WhatsappSessionStatus.HUMAN_HANDOFF) {
      const stillInHandoff = await this.handleHumanHandoffMessage(
        tenant,
        session,
        text,
        isMedia,
        mediaType,
        now,
      );
      if (stillInHandoff) {
        return {};
      }
    }

    if (isMedia) {
      return this.handleMediaMessage(tenant, session, text, mediaType, now);
    }

    if (!text && !buttonId) {
      return {};
    }

    const route = this.routerDomain.routeIncomingMessage(
      tenant,
      session.activeProfileId,
      session.status,
      text,
      buttonId,
      session.messages.at(-1)?.numericProfileFallback === true,
    );

    if (!route.profile) {
      return this.handleUnresolvedProfile(
        tenant,
        session,
        phone,
        text,
        route.wantsHuman,
        now,
      );
    }

    const activeProfile = route.profile;
    if (
      session.activeProfileId !== activeProfile.id ||
      !session.profileContext
    ) {
      session.profileContext = { id: randomUUID(), fields: {} };
    }
    session.activeProfileId = activeProfile.id;

    if (route.isPreFilledForm) {
      const formReply =
        `¡Recibimos los datos de tu consulta para *${activeProfile.name}*! 🙌\n\n` +
        'El equipo ya está revisando tu solicitud y te responde por acá en breve para avanzar.';
      return this.handoffImmediate(
        tenant,
        session,
        activeProfile.name,
        text,
        formReply,
        'prefilled_form',
        now,
      );
    }

    if (route.selectedViaButton) {
      await this.handleProfileSelection(
        tenant,
        session,
        activeProfile,
        phone,
        text || buttonId || activeProfile.name,
        now,
      );
      return {};
    }

    if (route.wantsHuman) {
      return this.handoffImmediate(
        tenant,
        session,
        activeProfile.name,
        text,
        '¡Perfecto! Ya le avisé a un asesor para que tome el chat y te atienda personalmente en breve.',
        'human_requested',
        now,
      );
    }

    return this.handleConversationalTurn(
      tenant,
      session,
      activeProfile,
      phone,
      text,
      now,
    );
  }

  private async loadOrCreateSession(
    tenantId: string,
    phone: string,
    contactName: string | null,
    now: Date,
  ): Promise<WhatsappSession> {
    const existing = await this.sessionRepo.findByTenantAndPhone(
      tenantId,
      phone,
    );
    if (!existing) {
      return this.sessionRepo.createDraft({
        tenantId,
        phoneNumber: phone,
        contactName,
        activeProfileId: null,
        status: WhatsappSessionStatus.ACTIVE_BOT,
        messages: [],
        leadSummary: null,
        handoffReason: null,
        handoffAt: null,
        lastInteractionAt: now,
      });
    }

    if (contactName && !existing.contactName) {
      existing.contactName = contactName;
    }
    return existing;
  }

  private async handleHumanHandoffMessage(
    tenant: WhatsappTenantConfig,
    session: WhatsappSession,
    text: string,
    isMedia: boolean,
    mediaType: string,
    now: Date,
  ): Promise<boolean> {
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
      return true;
    }

    session.status = WhatsappSessionStatus.ACTIVE_BOT;
    session.activeProfileId = null;
    session.profileContext = null;
    session.handoffAt = null;
    session.handoffReason = null;
    return false;
  }

  private async handleMediaMessage(
    tenant: WhatsappTenantConfig,
    session: WhatsappSession,
    caption: string,
    mediaType: string,
    now: Date,
  ): Promise<ProcessTurnResult> {
    const mediaProfile = this.resolveProfileForMedia(tenant, session, caption);
    const userEntry = caption
      ? `[${mediaType}] ${caption}`
      : `[${mediaType} recibido]`;
    const reply =
      '¡Recibí tu archivo! Ya le avisé al equipo para que lo revise personalmente y te responda por acá en breve.';

    return this.handoffImmediate(
      tenant,
      session,
      mediaProfile?.name || tenant.name,
      userEntry,
      reply,
      `media_received:${mediaType}`,
      now,
    );
  }

  private async handleUnresolvedProfile(
    tenant: WhatsappTenantConfig,
    session: WhatsappSession,
    phone: string,
    text: string,
    wantsHuman: boolean,
    now: Date,
  ): Promise<ProcessTurnResult> {
    if (wantsHuman) {
      return this.handoffImmediate(
        tenant,
        session,
        tenant.name,
        text,
        '¡Claro! Ya le avisé a un asesor para que tome la conversación y te responda personalmente en breve.',
        'human_requested',
        now,
      );
    }

    session.status = WhatsappSessionStatus.AWAITING_PROFILE;
    session.activeProfileId = null;
    session.profileContext = null;
    session.messages = this.appendMessage(session.messages, 'user', text, now);

    const options = (tenant.profiles || []).map((p) => ({
      id: `profile:${p.id}`,
      title: p.buttonTitle,
    }));

    const delivered = await this.cloudApi.sendInteractiveOptions(
      tenant,
      phone,
      tenant.welcomeBody,
      options,
      tenant.welcomeFooter,
    );

    session.messages = this.appendMessage(
      session.messages,
      'assistant',
      tenant.welcomeBody,
      now,
      undefined,
      delivered === 'numeric',
    );
    session.lastInteractionAt = now;
    await this.sessionRepo.save(session);
    return {};
  }

  private async handleProfileSelection(
    tenant: WhatsappTenantConfig,
    session: WhatsappSession,
    activeProfile: WhatsappTenantProfile,
    phone: string,
    userText: string,
    now: Date,
  ): Promise<void> {
    session.status = WhatsappSessionStatus.ACTIVE_BOT;
    session.messages = this.appendMessage(
      session.messages,
      'user',
      userText,
      now,
      session,
    );
    session.messages = this.appendMessage(
      session.messages,
      'assistant',
      activeProfile.initialGreeting,
      now,
      session,
    );
    session.lastInteractionAt = now;
    await this.sessionRepo.save(session);

    await this.cloudApi.sendTextMessage(
      tenant,
      phone,
      activeProfile.initialGreeting,
    );
  }

  private async handleConversationalTurn(
    tenant: WhatsappTenantConfig,
    session: WhatsappSession,
    activeProfile: WhatsappTenantProfile,
    phone: string,
    text: string,
    now: Date,
  ): Promise<ProcessTurnResult> {
    const context = session.profileContext!;
    const firstTurn = !session.messages.some(
      (msg) => msg.contextId === context.id && msg.role === 'assistant',
    );
    session.messages = this.appendMessage(
      session.messages,
      'user',
      text,
      now,
      session,
    );

    const profileHistory = session.messages.filter(
      (msg) =>
        msg.contextId === context.id && msg.profileId === activeProfile.id,
    );
    const pilotProfile = getPilotProfile(tenant, activeProfile);

    let replyText: string;
    let handoffReady: boolean;
    let handoffReason = 'ai_handoff_marker';

    if (pilotProfile) {
      const pilotResult = await this.qualifyPilotTurn(
        tenant,
        activeProfile,
        pilotProfile,
        context,
        profileHistory,
        text,
        firstTurn,
      );
      replyText = pilotResult.replyText;
      handoffReady = pilotResult.handoffReady;
      handoffReason = pilotResult.reason;
    } else {
      const aiReply = await this.aiProvider.generateReply(
        tenant,
        activeProfile,
        profileHistory,
      );
      replyText = aiReply.replyText;
      handoffReady = aiReply.handoffReady;
    }

    session.messages = this.appendMessage(
      session.messages,
      'assistant',
      replyText,
      now,
      session,
    );
    session.lastInteractionAt = now;

    await this.cloudApi.sendTextMessage(tenant, phone, replyText);

    if (handoffReady) {
      return this.finalizeHandoff(
        session,
        activeProfile.name,
        handoffReason,
        now,
      );
    }

    session.status = WhatsappSessionStatus.ACTIVE_BOT;
    await this.sessionRepo.save(session);
    return {};
  }

  private async qualifyPilotTurn(
    tenant: WhatsappTenantConfig,
    profile: WhatsappTenantProfile,
    pilotProfile: PilotProfile,
    context: NonNullable<WhatsappSession['profileContext']>,
    history: WhatsappChatMessage[],
    text: string,
    firstTurn: boolean,
  ): Promise<{ replyText: string; handoffReady: boolean; reason: string }> {
    const extraction = await this.aiProvider.extractQualification(
      tenant,
      pilotProfile,
      history,
    );
    const leadIn =
      pilotProfile === 'random' && firstTurn
        ? '¡Hola! Estás en el WhatsApp oficial de *RANDOM | Premium 3D Prints* (gestionado por Puntocode).'
        : '';

    if (!extraction.available) {
      return {
        replyText: [
          leadIn,
          'Recibí tu consulta. Fede va a seguir con vos por acá.',
        ]
          .filter(Boolean)
          .join('\n\n'),
        handoffReady: true,
        reason: 'ai_unavailable',
      };
    }

    context.fields = mergeQualification(
      pilotProfile,
      context.fields,
      extraction.fields,
      history,
    );
    const missing = missingQualification(pilotProfile, context.fields);
    const ready = missing.length === 0;
    const answer = commercialAnswer(pilotProfile, profile.systemPrompt, text);
    const directive = buildPilotTurnDirective({
      profile: pilotProfile,
      firstTurn,
      confirmedFields: context.fields,
      missingFields: missing,
      authorizedCommercialAnswer: answer,
      readyForHandoff: ready,
    });

    const guided = await this.aiProvider.generateGuidedReply(
      tenant,
      profile,
      history,
      directive,
    );

    if (
      guided?.available &&
      typeof guided.replyText === 'string' &&
      guided.replyText.trim()
    ) {
      let replyText = guided.replyText.trim();
      if (
        pilotProfile === 'random' &&
        firstTurn &&
        !replyText.toLowerCase().includes('gestionado por puntocode')
      ) {
        replyText = `${leadIn}\n\n${replyText}`;
      }
      return {
        replyText,
        handoffReady: ready,
        reason: 'qualification_completed',
      };
    }

    return {
      replyText: buildDeterministicPilotReply({
        profile: pilotProfile,
        firstTurn,
        authorizedCommercialAnswer: answer,
        missingFields: missing,
        readyForHandoff: ready,
      }),
      handoffReady: ready,
      reason: 'qualification_completed',
    };
  }

  private resolveProfileForMedia(
    tenant: WhatsappTenantConfig,
    session: WhatsappSession,
    caption: string,
  ): WhatsappTenantProfile | null {
    if (session.activeProfileId) {
      const existing = tenant.profiles.find(
        (p) => p.id === session.activeProfileId,
      );
      if (existing) return existing;
    }

    if (caption) {
      const route = this.routerDomain.routeIncomingMessage(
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
    tenant: WhatsappTenantConfig,
    session: WhatsappSession,
    profileName: string,
    userText: string,
    replyText: string,
    reason: string,
    now: Date,
  ): Promise<ProcessTurnResult> {
    session.messages = this.appendMessage(
      session.messages,
      'user',
      userText,
      now,
      session,
    );
    session.messages = this.appendMessage(
      session.messages,
      'assistant',
      replyText,
      now,
      session,
    );
    session.lastInteractionAt = now;

    await this.cloudApi.sendTextMessage(tenant, session.phoneNumber, replyText);
    return this.finalizeHandoff(session, profileName, reason, now);
  }

  private async finalizeHandoff(
    session: WhatsappSession,
    profileName: string,
    reason: string,
    now: Date,
  ): Promise<ProcessTurnResult> {
    const summary = this.buildLeadSummary(session, profileName, reason);
    session.status = WhatsappSessionStatus.HUMAN_HANDOFF;
    session.handoffAt = now;
    session.handoffReason = reason;
    session.leadSummary = summary;
    const saved = await this.sessionRepo.save(session);

    return {
      handoff: {
        session: saved,
        profileName,
        summary,
        reason,
      },
    };
  }

  private buildLeadSummary(
    session: WhatsappSession,
    profileName: string,
    reason: string,
  ): string {
    const context = session.profileContext;
    const relevantMessages = context
      ? session.messages.filter((message) => message.contextId === context.id)
      : session.messages;
    const fields = Object.entries(context?.fields ?? {}).map(
      ([field, value]) => `• ${field}: ${value}`,
    );
    const recent = relevantMessages
      .slice(-8)
      .map(
        (m) =>
          `${m.role === 'user' ? 'Cliente' : 'Bot'}: ${m.content.replace(/\n+/g, ' ')}`,
      )
      .join('\n');

    return [
      `🔔 *Nuevo Handoff WhatsApp (${profileName})*`,
      `• *Motivo:* ${reason}`,
      `• *Cliente:* ${session.contactName || 'Sin nombre'}`,
      `• *Teléfono:* +${session.phoneNumber}`,
      `• *Chat directo:* https://wa.me/${session.phoneNumber}`,
      ...fields,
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
      (c) => normalizePhone(c.wa_id || '') === normalizedPhone,
    );
    const name = matched?.profile?.name || null;
    return name ? name.trim() : null;
  }

  private appendMessage(
    existing: WhatsappChatMessage[] | undefined,
    role: 'user' | 'assistant',
    content: string,
    now: Date,
    session?: WhatsappSession,
    numericProfileFallback = false,
  ): WhatsappChatMessage[] {
    const history = Array.isArray(existing) ? [...existing] : [];
    history.push({
      role,
      content,
      timestamp: now.toISOString(),
      ...(session?.activeProfileId && session.profileContext
        ? {
            profileId: session.activeProfileId,
            contextId: session.profileContext.id,
          }
        : {}),
      ...(numericProfileFallback ? { numericProfileFallback: true } : {}),
    });
    return history.slice(-MAX_HISTORY_MESSAGES);
  }
}
