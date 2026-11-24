import { createMock, DeepMocked } from '@golevelup/ts-jest';
import { Test, TestingModule } from '@nestjs/testing';
import {
  buildDefaultPuntocodeRandomTenantSeed,
  PUNTOCODE_PROFILE,
  RANDOM_PROFILE,
} from '../../tenants/domain/constants/default-puntocode-random.seed';
import { WhatsappWebhookPayload } from '../domain/models/whatsapp-inbound.model';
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
import { WhatsappBotService } from './whatsapp-bot.service';

function buildPayload(
  phoneNumberId: string,
  from: string,
  body: string,
  name = 'Cliente Test',
): WhatsappWebhookPayload {
  return {
    object: 'whatsapp_business_account',
    entry: [
      {
        changes: [
          {
            value: {
              metadata: { phone_number_id: phoneNumberId },
              contacts: [{ wa_id: from, profile: { name } }],
              messages: [{ from, type: 'text', text: { body } }],
            },
          },
        ],
      },
    ],
  };
}

describe('WhatsappBotService (Multi-Tenant)', () => {
  let service: WhatsappBotService;
  let sessionRepo: jest.Mocked<WhatsappSessionRepositoryPort>;
  let tenantLookup: DeepMocked<WhatsappTenantLookupPort>;
  let aiProvider: DeepMocked<WhatsappAiProviderPort>;
  let cloudApi: DeepMocked<WhatsappCloudApiPort>;
  let notificationPort: DeepMocked<WhatsappNotificationPort>;
  let multiTenant: WhatsappTenantConfig;
  let singleTenant: WhatsappTenantConfig;

  beforeEach(async () => {
    sessionRepo = {
      findRecent: jest.fn(),
      findById: jest.fn(),
      findByTenantAndPhone: jest.fn(),
      createDraft: jest.fn((data) => ({
        id: 'draft-id',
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
    aiProvider.extractQualification.mockResolvedValue({
      available: true,
      fields: {},
    });
    aiProvider.generateGuidedReply.mockResolvedValue({ available: false });
    notificationPort.notifyHandoff.mockResolvedValue();

    multiTenant = {
      id: 'tenant-1',
      ...buildDefaultPuntocodeRandomTenantSeed({
        phoneNumberId: 'PHONE_ID_MULTI',
      }),
    };

    singleTenant = {
      ...multiTenant,
      id: 'tenant-2',
      slug: 'clinica-asuncion',
      name: 'Clínica Asunción',
      phoneNumberId: 'PHONE_ID_SINGLE',
      profiles: [
        {
          ...PUNTOCODE_PROFILE,
          id: 'atencion',
          name: 'Clínica Asunción',
          buttonTitle: 'Turnos',
          systemPrompt: 'Sos el asistente de Clínica Asunción.',
        },
      ],
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WhatsappBotService,
        { provide: WHATSAPP_SESSION_REPOSITORY, useValue: sessionRepo },
        { provide: WHATSAPP_TENANT_LOOKUP_PORT, useValue: tenantLookup },
        { provide: WHATSAPP_AI_PROVIDER_PORT, useValue: aiProvider },
        { provide: WHATSAPP_CLOUD_API_PORT, useValue: cloudApi },
        { provide: WHATSAPP_NOTIFICATION_PORT, useValue: notificationPort },
      ],
    }).compile();

    service = module.get<WhatsappBotService>(WhatsappBotService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should send interactive buttons on "Hola" for multi-profile tenant', async () => {
    tenantLookup.resolveActiveByPhoneNumberId.mockResolvedValue(multiTenant);
    sessionRepo.findByTenantAndPhone.mockResolvedValueOnce(null);

    await service.handleIncomingWebhook(
      buildPayload('PHONE_ID_MULTI', '595984000111', 'Hola'),
    );

    expect(cloudApi.sendInteractiveOptions).toHaveBeenCalledWith(
      multiTenant,
      '595984000111',
      multiTenant.welcomeBody,
      [
        { id: 'profile:puntocode', title: '💻 Desarrollo & Web' },
        { id: 'profile:random', title: '🖨️ Impresión 3D' },
      ],
      multiTenant.welcomeFooter,
    );
    expect(aiProvider.generateReply).not.toHaveBeenCalled();
    expect(aiProvider.extractQualification).not.toHaveBeenCalled();
  });

  it('should skip buttons and reply directly with AI on "Hola" for single-profile tenant', async () => {
    tenantLookup.resolveActiveByPhoneNumberId.mockResolvedValueOnce(
      singleTenant,
    );
    sessionRepo.findByTenantAndPhone.mockResolvedValueOnce(null);
    aiProvider.generateReply.mockResolvedValueOnce({
      replyText:
        '¡Hola! Bienvenido a Clínica Asunción, ¿en qué podemos ayudarte?',
      handoffReady: false,
    });

    await service.handleIncomingWebhook(
      buildPayload('PHONE_ID_SINGLE', '595984000111', 'Hola'),
    );

    expect(cloudApi.sendInteractiveOptions).not.toHaveBeenCalled();
    expect(aiProvider.generateReply).toHaveBeenCalledWith(
      singleTenant,
      singleTenant.profiles[0],
      expect.any(Array),
    );
    expect(cloudApi.sendTextMessage).toHaveBeenCalledWith(
      singleTenant,
      '595984000111',
      '¡Hola! Bienvenido a Clínica Asunción, ¿en qué podemos ayudarte?',
    );
  });

  it('should trigger HUMAN_HANDOFF only after the RANDOM fields are validated', async () => {
    tenantLookup.resolveActiveByPhoneNumberId.mockResolvedValue(multiTenant);
    const session = {
      id: 'sess-1',
      tenantId: multiTenant.id,
      phoneNumber: '595984000222',
      contactName: 'Lucas',
      activeProfileId: 'random',
      status: WhatsappSessionStatus.ACTIVE_BOT,
      messages: [],
      leadSummary: null,
      handoffAt: null,
      lastInteractionAt: new Date(),
    } as unknown as WhatsappSession;
    sessionRepo.findByTenantAndPhone.mockResolvedValue(session);

    aiProvider.extractQualification
      .mockResolvedValueOnce({
        available: true,
        fields: { product: 'soporte', variant: 'HyperX Cloud' },
      })
      .mockResolvedValueOnce({
        available: true,
        fields: { personalization: 'negro y rojo' },
      })
      .mockResolvedValueOnce({
        available: true,
        fields: { location: 'retiro Villa Elisa' },
      });

    const send = (body: string) =>
      service.handleIncomingWebhook(
        buildPayload('PHONE_ID_MULTI', '595984000222', body),
      );
    await send('Quiero un soporte para HyperX Cloud');
    await send('Negro y rojo');
    expect(notificationPort.notifyHandoff).not.toHaveBeenCalled();
    expect(cloudApi.sendTextMessage.mock.lastCall?.[2]).toBe(
      '¿En qué ciudad o barrio sería la entrega, o preferís retirar en Villa Elisa?',
    );
    await send('Prefiero retiro Villa Elisa');

    expect(session.status).toBe(WhatsappSessionStatus.HUMAN_HANDOFF);
    expect(session.profileContext?.fields).toMatchObject({
      variant: 'HyperX Cloud',
    });
    expect(notificationPort.notifyHandoff).toHaveBeenCalledWith(
      multiTenant,
      session,
      RANDOM_PROFILE.name,
      expect.stringContaining('https://wa.me/595984000222'),
    );
  });

  it('should accept a numeric reply only after the numbered menu was delivered', async () => {
    tenantLookup.resolveActiveByPhoneNumberId.mockResolvedValue(multiTenant);
    sessionRepo.findByTenantAndPhone.mockResolvedValueOnce(null);
    const send = (body: string) =>
      service.handleIncomingWebhook(
        buildPayload('PHONE_ID_MULTI', '595000001111', body),
      );

    await send('Hola');
    const session = await sessionRepo.save.mock.results[0].value;
    sessionRepo.findByTenantAndPhone.mockResolvedValue(session);
    cloudApi.sendInteractiveOptions.mockResolvedValueOnce('numeric');
    await send('2');
    expect(session.status).toBe(WhatsappSessionStatus.AWAITING_PROFILE);
    expect(session.activeProfileId).toBeNull();
    await send('2');
    expect(session.activeProfileId).toBe('random');
    expect(cloudApi.sendTextMessage).toHaveBeenLastCalledWith(
      multiTenant,
      '595000001111',
      RANDOM_PROFILE.initialGreeting,
    );
    expect(aiProvider.extractQualification).not.toHaveBeenCalled();
  });

  it.each([PUNTOCODE_PROFILE, RANDOM_PROFILE])(
    'should send the configured greeting for interactive selection of $id without using AI',
    async (profile) => {
      tenantLookup.resolveActiveByPhoneNumberId.mockResolvedValue(multiTenant);
      sessionRepo.findByTenantAndPhone.mockResolvedValueOnce(null);
      await service.handleIncomingWebhook({
        entry: [
          {
            changes: [
              {
                value: {
                  metadata: { phone_number_id: 'PHONE_ID_MULTI' },
                  messages: [
                    {
                      from: '595000001115',
                      type: 'interactive',
                      interactive: {
                        type: 'button_reply',
                        button_reply: { id: `profile:${profile.id}` },
                      },
                    },
                  ],
                },
              },
            ],
          },
        ],
      });
      expect(cloudApi.sendTextMessage).toHaveBeenCalledWith(
        multiTenant,
        '595000001115',
        profile.initialGreeting,
      );
      expect(aiProvider.extractQualification).not.toHaveBeenCalled();
    },
  );

  it('should continue qualifying an incomplete form and hand off a valid form without AI', async () => {
    tenantLookup.resolveActiveByPhoneNumberId.mockResolvedValue(multiTenant);
    sessionRepo.findByTenantAndPhone.mockResolvedValue(null);
    const send = (body: string) =>
      service.handleIncomingWebhook(
        buildPayload('PHONE_ID_MULTI', '595000001116', body),
      );

    await send(
      'Hola Puntocode, quisiera cotizar: landing\nNombre: Ana\nCorreo: incompleto',
    );
    expect(aiProvider.extractQualification).toHaveBeenCalledTimes(1);
    expect(notificationPort.notifyHandoff).not.toHaveBeenCalled();

    await send(
      'Hola Puntocode, quisiera cotizar: landing\nNombre: Ana\nCorreo: ana@ejemplo.test',
    );
    expect(aiProvider.extractQualification).toHaveBeenCalledTimes(1);
    expect(notificationPort.notifyHandoff).toHaveBeenCalledWith(
      multiTenant,
      expect.objectContaining({ status: WhatsappSessionStatus.HUMAN_HANDOFF }),
      PUNTOCODE_PROFILE.name,
      expect.stringContaining('ana@ejemplo.test'),
    );
  });

  it('should quote only authorized conditions and preserve only the current profile context', async () => {
    tenantLookup.resolveActiveByPhoneNumberId.mockResolvedValue(multiTenant);
    sessionRepo.findByTenantAndPhone.mockResolvedValueOnce(null);
    const send = (body: string) =>
      service.handleIncomingWebhook(
        buildPayload('PHONE_ID_MULTI', '595000001112', body),
      );

    aiProvider.extractQualification.mockResolvedValueOnce({
      available: true,
      fields: {
        need: 'landing',
        name: 'Inventado',
        company: 'No está en el mensaje',
      },
    });
    await send('Hola Puntocode, ¿cuál es el precio de una landing?');
    expect(cloudApi.sendTextMessage).toHaveBeenLastCalledWith(
      multiTenant,
      '595000001112',
      expect.stringContaining('Gs. 1.200.000'),
    );
    const session = await sessionRepo.save.mock.results[0].value;
    sessionRepo.findByTenantAndPhone.mockResolvedValue(session);
    expect(session.profileContext.fields).toEqual({ need: 'landing' });

    aiProvider.extractQualification.mockResolvedValueOnce({
      available: true,
      fields: { name: 'Ana', company: 'Acme' },
    });
    await send('Soy Ana de Acme');
    expect(cloudApi.sendTextMessage.mock.lastCall?.[2]).toBe(
      '¿Preferís recibir el presupuesto por chat o coordinar una llamada?',
    );

    await send('Hola RANDOM, ¿cuál es el precio de una figura?');
    expect(cloudApi.sendTextMessage.mock.lastCall?.[2]).toContain(
      'gestionado por Puntocode',
    );
    expect(cloudApi.sendTextMessage.mock.lastCall?.[2]).toContain(
      'Gs. 130.000',
    );
    expect(aiProvider.extractQualification.mock.lastCall?.[2]).toMatchObject([
      { role: 'user', profileId: 'random' },
    ]);
    expect(session.profileContext.fields).toEqual({});
    expect(
      session.messages.some(
        (message: { profileId?: string }) => message.profileId === 'puntocode',
      ),
    ).toBe(true);
  });

  it('should request only missing Puntocode fields until the lead is ready', async () => {
    tenantLookup.resolveActiveByPhoneNumberId.mockResolvedValue(multiTenant);
    sessionRepo.findByTenantAndPhone.mockResolvedValueOnce(null);
    const send = (body: string) =>
      service.handleIncomingWebhook(
        buildPayload('PHONE_ID_MULTI', '595000001114', body),
      );
    aiProvider.extractQualification.mockResolvedValueOnce({
      available: true,
      fields: { need: 'sistema SIFEN' },
    });
    await send('Puntocode, ¿cuánto me cuesta un sistema SIFEN?');
    expect(cloudApi.sendTextMessage.mock.lastCall?.[2]).toContain(
      'según el alcance',
    );
    const session = await sessionRepo.save.mock.results[0].value;
    sessionRepo.findByTenantAndPhone.mockResolvedValue(session);
    aiProvider.extractQualification.mockResolvedValueOnce({
      available: true,
      fields: { name: 'Ana Soto' },
    });
    await send('Ana Soto');
    expect(session.status).toBe(WhatsappSessionStatus.ACTIVE_BOT);
    expect(session.profileContext.fields).toEqual({
      name: 'Ana Soto',
      need: 'sistema SIFEN',
    });
    expect(cloudApi.sendTextMessage.mock.lastCall?.[2]).toBe(
      '¿Cuál es tu empresa o rubro? ¿Preferís recibir el presupuesto por chat o coordinar una llamada?',
    );
    expect(notificationPort.notifyHandoff).not.toHaveBeenCalled();
    aiProvider.extractQualification.mockResolvedValueOnce({
      available: true,
      fields: { company: 'Comercio Sierra' },
    });
    await send('Comercio Sierra');
    expect(notificationPort.notifyHandoff).not.toHaveBeenCalled();
    aiProvider.extractQualification.mockResolvedValueOnce({
      available: true,
      fields: { preference: 'presupuesto por chat' },
    });
    await send('Prefiero presupuesto por chat');
    expect(notificationPort.notifyHandoff).toHaveBeenCalledWith(
      multiTenant,
      session,
      PUNTOCODE_PROFILE.name,
      expect.stringContaining('sistema SIFEN'),
    );
  });

  it.each([
    ['Puntocode, quiero una web', 'ai_unavailable', 1],
    ['Puntocode, quiero hablar con un asesor', 'human_requested', 0],
  ] as const)(
    'records the handoff reason for "%s"',
    async (body, reason, calls) => {
      tenantLookup.resolveActiveByPhoneNumberId.mockResolvedValue(multiTenant);
      sessionRepo.findByTenantAndPhone.mockResolvedValueOnce(null);
      aiProvider.extractQualification.mockResolvedValue({ available: false });
      await service.handleIncomingWebhook(
        buildPayload('PHONE_ID_MULTI', '595000001114', body),
      );
      expect(sessionRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          status: WhatsappSessionStatus.HUMAN_HANDOFF,
          handoffReason: reason,
        }),
      );
      expect(aiProvider.extractQualification).toHaveBeenCalledTimes(calls);
      expect(notificationPort.notifyHandoff).toHaveBeenCalledTimes(1);
    },
  );

  it('should silence bot during 24h HUMAN_HANDOFF window and reactivate after 24h', async () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const handoffSession = {
      id: 'sess-2',
      tenantId: multiTenant.id,
      phoneNumber: '595984000333',
      contactName: 'Lucas',
      activeProfileId: 'random',
      status: WhatsappSessionStatus.HUMAN_HANDOFF,
      messages: [],
      leadSummary: 'Resumen',
      handoffAt: twoHoursAgo,
      lastInteractionAt: twoHoursAgo,
    } as unknown as WhatsappSession;

    tenantLookup.resolveActiveByPhoneNumberId.mockResolvedValueOnce(
      multiTenant,
    );
    sessionRepo.findByTenantAndPhone.mockResolvedValueOnce(handoffSession);

    await service.handleIncomingWebhook(
      buildPayload('PHONE_ID_MULTI', '595984000333', 'Te envío la seña'),
    );

    expect(cloudApi.sendTextMessage).not.toHaveBeenCalled();
    expect(aiProvider.generateReply).not.toHaveBeenCalled();

    const twentySixHoursAgo = new Date(Date.now() - 26 * 60 * 60 * 1000);
    handoffSession.lastInteractionAt = twentySixHoursAgo;

    tenantLookup.resolveActiveByPhoneNumberId.mockResolvedValueOnce(
      multiTenant,
    );
    sessionRepo.findByTenantAndPhone.mockResolvedValueOnce(handoffSession);

    await service.handleIncomingWebhook(
      buildPayload('PHONE_ID_MULTI', '595984000333', 'Hola'),
    );

    expect(handoffSession.status).toBe(WhatsappSessionStatus.AWAITING_PROFILE);
    expect(cloudApi.sendInteractiveOptions).toHaveBeenCalled();
  });

  it('should handoff immediately on media messages', async () => {
    tenantLookup.resolveActiveByPhoneNumberId.mockResolvedValueOnce(
      multiTenant,
    );
    const session = {
      id: 'sess-3',
      tenantId: multiTenant.id,
      phoneNumber: '595984000444',
      contactName: 'Ana',
      activeProfileId: 'random',
      status: WhatsappSessionStatus.ACTIVE_BOT,
      messages: [],
      leadSummary: null,
      handoffAt: null,
      lastInteractionAt: new Date(),
    } as unknown as WhatsappSession;
    sessionRepo.findByTenantAndPhone.mockResolvedValueOnce(session);

    await service.handleIncomingWebhook({
      entry: [
        {
          changes: [
            {
              value: {
                metadata: { phone_number_id: 'PHONE_ID_MULTI' },
                messages: [
                  {
                    from: '595984000444',
                    type: 'image',
                    image: { id: 'img-1', caption: 'Foto para figura 3D' },
                  },
                ],
              },
            },
          ],
        },
      ],
    });

    expect(session.status).toBe(WhatsappSessionStatus.HUMAN_HANDOFF);
    expect(notificationPort.notifyHandoff).toHaveBeenCalled();
  });

  it('uses guided natural reply on pilot greeting and partial name without premature handoff', async () => {
    tenantLookup.resolveActiveByPhoneNumberId.mockResolvedValue(multiTenant);
    sessionRepo.findByTenantAndPhone.mockResolvedValueOnce(null);
    aiProvider.extractQualification.mockResolvedValueOnce({
      available: true,
      fields: {},
    });
    aiProvider.generateGuidedReply.mockResolvedValueOnce({
      available: true,
      replyText:
        '¡Hola! Soy el asistente de Puntocode. ¿Cómo te llamás y de qué rubro es tu empresa?',
    });

    await service.handleIncomingWebhook(
      buildPayload('PHONE_ID_MULTI', '595000001199', 'Puntocode, hola'),
    );

    expect(aiProvider.generateGuidedReply).toHaveBeenCalledWith(
      multiTenant,
      PUNTOCODE_PROFILE,
      expect.any(Array),
      expect.stringContaining('Primer turno en Puntocode'),
    );
    expect(cloudApi.sendTextMessage).toHaveBeenLastCalledWith(
      multiTenant,
      '595000001199',
      '¡Hola! Soy el asistente de Puntocode. ¿Cómo te llamás y de qué rubro es tu empresa?',
    );

    const session = await sessionRepo.save.mock.results[0].value;
    sessionRepo.findByTenantAndPhone.mockResolvedValueOnce(session);
    aiProvider.extractQualification.mockResolvedValueOnce({
      available: true,
      fields: { name: 'Juan Perez' },
    });
    aiProvider.generateGuidedReply.mockResolvedValueOnce({
      available: true,
      replyText:
        '¡Un gusto, Juan! ¿Cuál es tu empresa o rubro y qué proyecto necesitás resolver?',
    });

    await service.handleIncomingWebhook(
      buildPayload('PHONE_ID_MULTI', '595000001199', 'Juan Perez'),
    );

    expect(session.status).toBe(WhatsappSessionStatus.ACTIVE_BOT);
    expect(session.profileContext.fields).toEqual({ name: 'Juan Perez' });
    expect(notificationPort.notifyHandoff).not.toHaveBeenCalled();
    expect(aiProvider.generateGuidedReply).toHaveBeenLastCalledWith(
      multiTenant,
      PUNTOCODE_PROFILE,
      expect.any(Array),
      expect.stringContaining('name="Juan Perez"'),
    );
  });

  it('falls back deterministically without ai_unavailable when generateGuidedReply fails', async () => {
    tenantLookup.resolveActiveByPhoneNumberId.mockResolvedValue(multiTenant);
    sessionRepo.findByTenantAndPhone.mockResolvedValueOnce(null);
    aiProvider.extractQualification.mockResolvedValueOnce({
      available: true,
      fields: { name: 'Juan Perez' },
    });
    aiProvider.generateGuidedReply.mockResolvedValueOnce({ available: false });

    await service.handleIncomingWebhook(
      buildPayload(
        'PHONE_ID_MULTI',
        '595000001198',
        'Puntocode, soy Juan Perez',
      ),
    );

    const session = await sessionRepo.save.mock.results[0].value;
    expect(session.status).toBe(WhatsappSessionStatus.ACTIVE_BOT);
    expect(session.profileContext.fields).toEqual({ name: 'Juan Perez' });
    expect(notificationPort.notifyHandoff).not.toHaveBeenCalled();
    expect(cloudApi.sendTextMessage).toHaveBeenLastCalledWith(
      multiTenant,
      '595000001198',
      expect.stringContaining('Gracias por escribir a *Puntocode*'),
    );
  });
});
