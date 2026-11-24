import { createMock, DeepMocked } from '@golevelup/ts-jest';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { buildDefaultPuntocodeRandomTenantSeed } from '../../tenants/domain/constants/default-puntocode-random.seed';
import { WhatsappInboundEvent } from '../domain/models/whatsapp-inbound.model';
import { WhatsappOutboundEffect } from '../domain/models/whatsapp-outbound-effect.model';
import {
  WhatsappSession,
  WhatsappSessionStatus,
} from '../domain/models/whatsapp-session.model';
import { WhatsappTenantConfig } from '../domain/models/whatsapp-tenant-config.model';
import {
  WHATSAPP_AI_PROVIDER_PORT,
  WhatsappAiProviderPort,
} from '../domain/ports/ai-provider.port';
import {
  WHATSAPP_CLOUD_API_PORT,
  WhatsappCloudApiPort,
} from '../domain/ports/cloud-api.port';
import {
  WHATSAPP_INBOUND_EVENT_REPOSITORY,
  WhatsappInboundEventRepositoryPort,
} from '../domain/ports/inbound-event-repository.port';
import {
  WHATSAPP_NOTIFICATION_PORT,
  WhatsappNotificationPort,
} from '../domain/ports/notification.port';
import {
  WHATSAPP_OUTBOUND_EFFECT_REPOSITORY,
  WhatsappOutboundEffectRepositoryPort,
} from '../domain/ports/outbound-effect-repository.port';
import {
  WHATSAPP_SESSION_REPOSITORY,
  WhatsappSessionRepositoryPort,
} from '../domain/ports/session-repository.port';
import {
  WHATSAPP_TENANT_LOOKUP_PORT,
  WhatsappTenantLookupPort,
} from '../domain/ports/tenant-lookup.port';
import { WhatsappBotService } from './whatsapp-bot.service';
import { WhatsappInboxWorkerService } from './whatsapp-inbox-worker.service';

describe('WhatsappInboxWorkerService (BOT-001 Phase 3)', () => {
  let worker: WhatsappInboxWorkerService;
  let botService: WhatsappBotService;
  let inboundRepo: jest.Mocked<WhatsappInboundEventRepositoryPort>;
  let outboundRepo: jest.Mocked<WhatsappOutboundEffectRepositoryPort>;
  let sessionRepo: jest.Mocked<WhatsappSessionRepositoryPort>;
  let tenantLookup: DeepMocked<WhatsappTenantLookupPort>;
  let aiProvider: DeepMocked<WhatsappAiProviderPort>;
  let cloudApi: DeepMocked<WhatsappCloudApiPort>;
  let notificationPort: DeepMocked<WhatsappNotificationPort>;
  let tenant: WhatsappTenantConfig;

  beforeEach(async () => {
    inboundRepo = {
      insertBatchIgnoreDuplicates: jest.fn(),
      claimNextReadyEvent: jest.fn(),
      markCompleted: jest.fn(),
      releaseForRetry: jest.fn(),
      markFailed: jest.fn(),
    };

    outboundRepo = {
      enqueueBatchIgnoreDuplicates: jest.fn(),
      claimReadyEffects: jest.fn(),
      markSent: jest.fn(),
      markUncertain: jest.fn(),
      scheduleRetry: jest.fn(),
      markFailed: jest.fn(),
    };

    sessionRepo = {
      findRecent: jest.fn(),
      findById: jest.fn(),
      findByTenantAndPhone: jest.fn(),
      createDraft: jest.fn((data) => ({
        id: 'session-1',
        createdAt: new Date(),
        updatedAt: new Date(),
        ...data,
      })),
      save: jest.fn(async (data) => data),
    };

    tenantLookup = createMock<WhatsappTenantLookupPort>();
    aiProvider = createMock<WhatsappAiProviderPort>();
    cloudApi = createMock<WhatsappCloudApiPort>();
    notificationPort = createMock<WhatsappNotificationPort>();

    cloudApi.sendTextMessage.mockResolvedValue();
    cloudApi.sendInteractiveOptions.mockResolvedValue('interactive');

    tenant = {
      id: 'tenant-1',
      ...buildDefaultPuntocodeRandomTenantSeed({
        phoneNumberId: '1059283749283',
        notificationEmails: ['ops@ejemplo.test'],
        notificationWhatsapp: '595981999888',
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WhatsappBotService,
        WhatsappInboxWorkerService,
        { provide: WHATSAPP_INBOUND_EVENT_REPOSITORY, useValue: inboundRepo },
        {
          provide: WHATSAPP_OUTBOUND_EFFECT_REPOSITORY,
          useValue: outboundRepo,
        },
        { provide: WHATSAPP_SESSION_REPOSITORY, useValue: sessionRepo },
        { provide: WHATSAPP_TENANT_LOOKUP_PORT, useValue: tenantLookup },
        { provide: WHATSAPP_AI_PROVIDER_PORT, useValue: aiProvider },
        { provide: WHATSAPP_CLOUD_API_PORT, useValue: cloudApi },
        { provide: WHATSAPP_NOTIFICATION_PORT, useValue: notificationPort },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) =>
              key === 'WHATSAPP_WORKER_ENABLED' ? 'false' : undefined,
            ),
          },
        },
      ],
    }).compile();

    worker = module.get<WhatsappInboxWorkerService>(WhatsappInboxWorkerService);
    botService = module.get<WhatsappBotService>(WhatsappBotService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('derives with ai_unavailable reason and enqueues independent channel effects when AI is unavailable', async () => {
    const now = new Date('2026-11-23T12:00:00.000Z');
    const inboundEvent: WhatsappInboundEvent = {
      id: 'evt-1',
      tenantId: tenant.id,
      providerMessageId: 'wamid.1',
      phoneNumber: '595984000111',
      payload: {
        message: {
          id: 'wamid.1',
          from: '595984000111',
          type: 'text',
          text: { body: 'Puntocode, necesito una web' },
        },
        contactName: 'Ana',
      },
      status: 'processing',
      attempts: 0,
      receivedAt: now,
      leaseExpiresAt: new Date(now.getTime() + 30_000),
    };

    inboundRepo.claimNextReadyEvent.mockResolvedValueOnce(inboundEvent);
    tenantLookup.findById.mockResolvedValueOnce(tenant);
    sessionRepo.findByTenantAndPhone.mockResolvedValueOnce(null);
    aiProvider.extractQualification.mockResolvedValueOnce({ available: false });

    const processed = await worker.processNextInboundEvent(now);

    expect(processed).toBe(true);
    expect(sessionRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({
        status: WhatsappSessionStatus.HUMAN_HANDOFF,
        handoffReason: 'ai_unavailable',
      }),
    );
    expect(outboundRepo.enqueueBatchIgnoreDuplicates).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          inboundEventId: 'evt-1',
          purpose: 'handoff_alert',
          channel: 'email',
          recipient: 'ops@ejemplo.test',
        }),
        expect.objectContaining({
          inboundEventId: 'evt-1',
          purpose: 'handoff_alert',
          channel: 'whatsapp',
          recipient: '595981999888',
        }),
      ]),
    );
    expect(inboundRepo.markCompleted).toHaveBeenCalledWith('evt-1');
  });

  it('dispatches email and whatsapp independently, retrying transient failures and marking uncertain timeouts', async () => {
    const now = new Date('2026-11-23T12:05:00.000Z');
    const emailEffect: WhatsappOutboundEffect = {
      id: 'eff-email',
      inboundEventId: 'evt-1',
      purpose: 'handoff_alert',
      channel: 'email',
      recipient: 'ops@ejemplo.test',
      payload: {
        tenantId: tenant.id,
        contactName: 'Ana',
        phoneNumber: '595984000111',
        profileName: 'Puntocode',
        summary: 'Resumen',
      },
      status: 'processing',
      attempts: 0,
      nextAttemptAt: now,
      providerReference: null,
    };
    const waRetryEffect: WhatsappOutboundEffect = {
      ...emailEffect,
      id: 'eff-wa-fail',
      channel: 'whatsapp',
      recipient: '595981999888',
      attempts: 1,
    };
    const waUncertainEffect: WhatsappOutboundEffect = {
      ...emailEffect,
      id: 'eff-wa-timeout',
      channel: 'whatsapp',
      recipient: '595981999889',
      attempts: 0,
    };

    outboundRepo.claimReadyEffects.mockResolvedValueOnce([
      emailEffect,
      waRetryEffect,
      waUncertainEffect,
    ]);
    tenantLookup.findById.mockResolvedValue(tenant);
    notificationPort.sendEmailAlert.mockResolvedValueOnce({
      status: 'sent',
      providerReference: 'resend-id-1',
    });
    notificationPort.sendWhatsappAlert
      .mockResolvedValueOnce({ status: 'failed' })
      .mockResolvedValueOnce({ status: 'uncertain' });

    const count = await worker.processPendingOutboundEffects(now);

    expect(count).toBe(3);
    expect(outboundRepo.markSent).toHaveBeenCalledWith(
      'eff-email',
      'resend-id-1',
    );
    expect(outboundRepo.scheduleRetry).toHaveBeenCalledWith(
      'eff-wa-fail',
      new Date(now.getTime() + 2_000),
    );
    expect(outboundRepo.markUncertain).toHaveBeenCalledWith('eff-wa-timeout');
  });

  it('marks outbound effect as failed after max attempts', async () => {
    const now = new Date('2026-11-23T12:10:00.000Z');
    const exhaustedEffect: WhatsappOutboundEffect = {
      id: 'eff-max',
      inboundEventId: 'evt-1',
      purpose: 'handoff_alert',
      channel: 'whatsapp',
      recipient: '595981999888',
      payload: { tenantId: tenant.id, summary: 'Resumen' },
      status: 'processing',
      attempts: 4,
      nextAttemptAt: now,
      providerReference: null,
    };

    outboundRepo.claimReadyEffects.mockResolvedValueOnce([exhaustedEffect]);
    tenantLookup.findById.mockResolvedValueOnce(tenant);
    notificationPort.sendWhatsappAlert.mockResolvedValueOnce({
      status: 'failed',
    });

    await worker.processPendingOutboundEffects(now);

    expect(outboundRepo.markFailed).toHaveBeenCalledWith('eff-max');
    expect(outboundRepo.scheduleRetry).not.toHaveBeenCalled();
  });

  it('clears handoffReason on resetSession and reactivates at TTL boundary', async () => {
    const handoffAt = new Date('2026-11-23T00:00:00.000Z');
    const session: WhatsappSession = {
      id: 'sess-ttl',
      tenantId: tenant.id,
      phoneNumber: '595984000555',
      contactName: 'Lucas',
      activeProfileId: 'random',
      status: WhatsappSessionStatus.HUMAN_HANDOFF,
      messages: [],
      leadSummary: 'Resumen',
      handoffReason: 'qualification_completed',
      handoffAt,
      lastInteractionAt: handoffAt,
      createdAt: handoffAt,
      updatedAt: handoffAt,
    };

    sessionRepo.findById.mockResolvedValueOnce({ ...session });
    const reset = await botService.resetSession('sess-ttl');
    expect(reset.status).toBe(WhatsappSessionStatus.ACTIVE_BOT);
    expect(reset.handoffReason).toBeNull();
    expect(reset.handoffAt).toBeNull();

    const exactTtl = new Date('2026-11-24T00:00:00.000Z');
    inboundRepo.claimNextReadyEvent.mockResolvedValueOnce({
      id: 'evt-ttl',
      tenantId: tenant.id,
      providerMessageId: 'wamid.ttl',
      phoneNumber: session.phoneNumber,
      payload: {
        message: {
          id: 'wamid.ttl',
          from: session.phoneNumber,
          type: 'text',
          text: { body: 'Hola de nuevo' },
        },
      },
      status: 'processing',
      attempts: 0,
      receivedAt: exactTtl,
      leaseExpiresAt: new Date(exactTtl.getTime() + 30_000),
    });
    tenantLookup.findById.mockResolvedValueOnce(tenant);
    sessionRepo.findByTenantAndPhone.mockResolvedValueOnce(session);

    await worker.processNextInboundEvent(exactTtl);

    expect(session.status).toBe(WhatsappSessionStatus.AWAITING_PROFILE);
    expect(session.handoffReason).toBeNull();
    expect(cloudApi.sendInteractiveOptions).toHaveBeenCalledTimes(1);
  });
});
