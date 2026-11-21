import { createMock, DeepMocked } from '@golevelup/ts-jest';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  buildDefaultPuntocodeRandomTenantSeed,
  PUNTOCODE_PROFILE,
  RANDOM_PROFILE,
} from '../../tenants/constants/default-puntocode-random.seed';
import { WhatsappTenant } from '../../tenants/entities/whatsapp-tenant.entity';
import { TenantsService } from '../../tenants/tenants.service';
import {
  WhatsappSession,
  WhatsappSessionStatus,
} from '../entities/whatsapp-session.entity';
import { WhatsappWebhookPayload } from '../interfaces/whatsapp-cloud-webhook.interface';
import { WhatsappAiService } from './whatsapp-ai.service';
import { WhatsappBotService } from './whatsapp-bot.service';
import { WhatsappCloudApiService } from './whatsapp-cloud-api.service';
import { WhatsappNotificationService } from './whatsapp-notification.service';
import { WhatsappRouterService } from './whatsapp-router.service';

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
  let sessionRepo: jest.Mocked<Repository<WhatsappSession>>;
  let tenantsService: DeepMocked<TenantsService>;
  let aiService: DeepMocked<WhatsappAiService>;
  let cloudApiService: DeepMocked<WhatsappCloudApiService>;
  let notificationService: DeepMocked<WhatsappNotificationService>;
  let multiTenant: WhatsappTenant;
  let singleTenant: WhatsappTenant;

  beforeEach(async () => {
    sessionRepo = {
      findOne: jest.fn(),
      find: jest.fn(),
      create: jest.fn((data) => data as WhatsappSession),
      save: jest.fn(async (data) => data as WhatsappSession),
    } as unknown as jest.Mocked<Repository<WhatsappSession>>;

    tenantsService = createMock<TenantsService>();
    aiService = createMock<WhatsappAiService>();
    cloudApiService = createMock<WhatsappCloudApiService>();
    notificationService = createMock<WhatsappNotificationService>();

    cloudApiService.sendTextMessage.mockResolvedValue();
    cloudApiService.sendInteractiveOptions.mockResolvedValue();
    notificationService.notifyHandoff.mockResolvedValue();

    multiTenant = {
      id: 'tenant-1',
      createdAt: new Date(),
      updatedAt: new Date(),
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
        WhatsappRouterService,
        { provide: getRepositoryToken(WhatsappSession), useValue: sessionRepo },
        { provide: TenantsService, useValue: tenantsService },
        { provide: WhatsappAiService, useValue: aiService },
        { provide: WhatsappCloudApiService, useValue: cloudApiService },
        { provide: WhatsappNotificationService, useValue: notificationService },
      ],
    }).compile();

    service = module.get<WhatsappBotService>(WhatsappBotService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should send interactive buttons on "Hola" for multi-profile tenant', async () => {
    tenantsService.resolveTenantByPhoneNumberId.mockResolvedValueOnce(
      multiTenant,
    );
    sessionRepo.findOne.mockResolvedValueOnce(null);

    await service.handleIncomingWebhook(
      buildPayload('PHONE_ID_MULTI', '595984000111', 'Hola'),
    );

    expect(cloudApiService.sendInteractiveOptions).toHaveBeenCalledWith(
      multiTenant,
      '595984000111',
      multiTenant.welcomeBody,
      [
        { id: 'profile:puntocode', title: '💻 Desarrollo & Web' },
        { id: 'profile:random', title: '🖨️ Impresión 3D' },
      ],
      multiTenant.welcomeFooter,
    );
    expect(aiService.generateReply).not.toHaveBeenCalled();
  });

  it('should skip buttons and reply directly with AI on "Hola" for single-profile tenant', async () => {
    tenantsService.resolveTenantByPhoneNumberId.mockResolvedValueOnce(
      singleTenant,
    );
    sessionRepo.findOne.mockResolvedValueOnce(null);
    aiService.generateReply.mockResolvedValueOnce({
      replyText: '¡Hola! Bienvenido a Clínica Asunción, ¿en qué podemos ayudarte?',
      handoffReady: false,
    });

    await service.handleIncomingWebhook(
      buildPayload('PHONE_ID_SINGLE', '595984000111', 'Hola'),
    );

    expect(cloudApiService.sendInteractiveOptions).not.toHaveBeenCalled();
    expect(aiService.generateReply).toHaveBeenCalledWith(
      singleTenant,
      singleTenant.profiles[0],
      expect.any(Array),
    );
    expect(cloudApiService.sendTextMessage).toHaveBeenCalledWith(
      singleTenant,
      '595984000111',
      '¡Hola! Bienvenido a Clínica Asunción, ¿en qué podemos ayudarte?',
    );
  });

  it('should trigger HUMAN_HANDOFF and notify when AI marks handoffReady', async () => {
    tenantsService.resolveTenantByPhoneNumberId.mockResolvedValueOnce(
      multiTenant,
    );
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
    sessionRepo.findOne.mockResolvedValueOnce(session);

    aiService.generateReply.mockResolvedValueOnce({
      replyText: 'Genial, Fede te confirma la seña en breve.',
      handoffReady: true,
    });

    await service.handleIncomingWebhook(
      buildPayload(
        'PHONE_ID_MULTI',
        '595984000222',
        'Soporte negro/rojo tag LUCAS retiro Villa Elisa',
      ),
    );

    expect(session.status).toBe(WhatsappSessionStatus.HUMAN_HANDOFF);
    expect(notificationService.notifyHandoff).toHaveBeenCalledWith(
      multiTenant,
      session,
      RANDOM_PROFILE.name,
      expect.stringContaining('https://wa.me/595984000222'),
    );
  });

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

    tenantsService.resolveTenantByPhoneNumberId.mockResolvedValueOnce(
      multiTenant,
    );
    sessionRepo.findOne.mockResolvedValueOnce(handoffSession);

    await service.handleIncomingWebhook(
      buildPayload('PHONE_ID_MULTI', '595984000333', 'Te envío la seña'),
    );

    expect(cloudApiService.sendTextMessage).not.toHaveBeenCalled();
    expect(aiService.generateReply).not.toHaveBeenCalled();

    const twentySixHoursAgo = new Date(Date.now() - 26 * 60 * 60 * 1000);
    handoffSession.lastInteractionAt = twentySixHoursAgo;

    tenantsService.resolveTenantByPhoneNumberId.mockResolvedValueOnce(
      multiTenant,
    );
    sessionRepo.findOne.mockResolvedValueOnce(handoffSession);

    await service.handleIncomingWebhook(
      buildPayload('PHONE_ID_MULTI', '595984000333', 'Hola'),
    );

    expect(handoffSession.status).toBe(WhatsappSessionStatus.AWAITING_PROFILE);
    expect(cloudApiService.sendInteractiveOptions).toHaveBeenCalled();
  });

  it('should handoff immediately on media messages', async () => {
    tenantsService.resolveTenantByPhoneNumberId.mockResolvedValueOnce(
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
    sessionRepo.findOne.mockResolvedValueOnce(session);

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
    expect(notificationService.notifyHandoff).toHaveBeenCalled();
  });
});
