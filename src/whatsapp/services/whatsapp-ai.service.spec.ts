import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import OpenAI from 'openai';
import {
  buildDefaultPuntocodeRandomTenantSeed,
  HANDOFF_MARKER,
  RANDOM_PROFILE,
} from '../../tenants/constants/default-puntocode-random.seed';
import { WhatsappTenant } from '../../tenants/entities/whatsapp-tenant.entity';
import { WhatsappAiService } from './whatsapp-ai.service';

const mockCreate = jest.fn();
jest.mock('openai', () => {
  return jest.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: mockCreate,
      },
    },
  }));
});

describe('WhatsappAiService', () => {
  let service: WhatsappAiService;
  let configService: { get: jest.Mock };
  let tenant: WhatsappTenant;

  beforeEach(async () => {
    configService = {
      get: jest.fn((key: string) => {
        if (key === 'OPENROUTER_API_KEY') return 'sk-or-v1-test-valid-key';
        if (key === 'WHATSAPP_AI_MODEL') return 'openrouter/free';
        return undefined;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WhatsappAiService,
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<WhatsappAiService>(WhatsappAiService);

    tenant = {
      id: 'tenant-1',
      createdAt: new Date(),
      updatedAt: new Date(),
      ...buildDefaultPuntocodeRandomTenantSeed(),
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should call OpenRouter with profile systemPrompt and parse handoff marker', async () => {
    mockCreate.mockResolvedValueOnce({
      choices: [
        {
          message: {
            content: `Anotado todo, Fede te confirma enseguida. ${HANDOFF_MARKER}`,
          },
        },
      ],
    });

    const result = await service.generateReply(tenant, RANDOM_PROFILE, [
      {
        role: 'user',
        content: 'Soporte negro y rojo con tag FEDE en Villa Elisa',
        timestamp: '2026-11-20T10:00:00Z',
      },
    ]);

    expect(OpenAI).toHaveBeenCalled();
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'openrouter/free',
        messages: expect.arrayContaining([
          { role: 'system', content: RANDOM_PROFILE.systemPrompt },
        ]),
      }),
    );
    expect(result.handoffReady).toBe(true);
    expect(result.replyText).toBe('Anotado todo, Fede te confirma enseguida.');
  });

  it('should fall back safely to handoff if OpenRouter fails', async () => {
    mockCreate.mockRejectedValueOnce(new Error('Rate limit'));

    const result = await service.generateReply(tenant, RANDOM_PROFILE, [
      {
        role: 'user',
        content: 'Hola',
        timestamp: '2026-11-20T10:00:00Z',
      },
    ]);

    expect(result.handoffReady).toBe(true);
    expect(result.replyText).toContain('RANDOM');
  });
});
