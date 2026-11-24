import { createMock, DeepMocked } from '@golevelup/ts-jest';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { buildDefaultPuntocodeRandomTenantSeed } from '../../../tenants/domain/constants/default-puntocode-random.seed';
import {
  WhatsappSession,
  WhatsappSessionStatus,
} from '../../domain/models/whatsapp-session.model';
import { WhatsappTenantConfig } from '../../domain/models/whatsapp-tenant-config.model';
import {
  WHATSAPP_CLOUD_API_PORT,
  WhatsappCloudApiPort,
} from '../../domain/ports/cloud-api.port';
import { HandoffNotificationAdapter } from './handoff-notification.adapter';

const mockResendSend = jest.fn().mockResolvedValue({ id: 'email-ok' });
jest.mock('resend', () => ({
  Resend: jest.fn().mockImplementation(() => ({
    emails: { send: mockResendSend },
  })),
}));

describe('HandoffNotificationAdapter', () => {
  let adapter: HandoffNotificationAdapter;
  let cloudApi: DeepMocked<WhatsappCloudApiPort>;
  let configService: { get: jest.Mock };

  beforeEach(async () => {
    cloudApi = createMock<WhatsappCloudApiPort>();
    cloudApi.sendTextMessage.mockResolvedValue();

    configService = {
      get: jest.fn((key: string) => {
        if (key === 'RESEND_API_KEY') return 're_valid_test_key';
        if (key === 'EMAIL_FROM') return 'Puntocode <noreply@puntocode.com.py>';
        if (key === 'WHATSAPP_ADMIN_PHONE') return '595981999000';
        return undefined;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HandoffNotificationAdapter,
        { provide: ConfigService, useValue: configService },
        { provide: WHATSAPP_CLOUD_API_PORT, useValue: cloudApi },
      ],
    }).compile();

    adapter = module.get<HandoffNotificationAdapter>(
      HandoffNotificationAdapter,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should send escaped email alert via Resend and WhatsApp alert to admin', async () => {
    const tenant: WhatsappTenantConfig = {
      id: 't1',
      ...buildDefaultPuntocodeRandomTenantSeed({
        notificationEmails: ['fede@puntocode.com.py'],
        notificationWhatsapp: '595981999000',
      }),
    };

    const session = {
      id: 's1',
      tenantId: 't1',
      phoneNumber: '595984123456',
      contactName: '<script>Juan</script>',
      activeProfileId: 'random',
      status: WhatsappSessionStatus.HUMAN_HANDOFF,
      messages: [],
      leadSummary: 'Resumen',
      handoffAt: new Date(),
      lastInteractionAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    } as WhatsappSession;

    await adapter.notifyHandoff(
      tenant,
      session,
      'RANDOM | Premium 3D Prints',
      'Cliente: <b>Juan</b>\nLinea 2',
    );

    expect(mockResendSend).toHaveBeenCalledWith(
      expect.objectContaining({
        to: ['fede@puntocode.com.py'],
        subject: expect.stringContaining('&lt;script&gt;Juan&lt;/script&gt;'),
        html: expect.stringContaining('&lt;b&gt;Juan&lt;/b&gt;<br/>Linea 2'),
      }),
    );
    expect(cloudApi.sendTextMessage).toHaveBeenCalledWith(
      tenant,
      '595981999000',
      'Cliente: <b>Juan</b>\nLinea 2',
    );
  });
});
