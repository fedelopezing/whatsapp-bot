import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import OpenAI from 'openai';
import {
  buildDefaultPuntocodeRandomTenantSeed,
  HANDOFF_MARKER,
  RANDOM_PROFILE,
} from '../../../tenants/domain/constants/default-puntocode-random.seed';
import { WhatsappTenantConfig } from '../../domain/models/whatsapp-tenant-config.model';
import { OpenRouterAiAdapter } from './openrouter-ai.adapter';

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

describe('OpenRouterAiAdapter', () => {
  let adapter: OpenRouterAiAdapter;
  let configService: { get: jest.Mock };
  let tenant: WhatsappTenantConfig;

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
        OpenRouterAiAdapter,
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    adapter = module.get<OpenRouterAiAdapter>(OpenRouterAiAdapter);

    tenant = {
      id: 'tenant-1',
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

    const result = await adapter.generateReply(tenant, RANDOM_PROFILE, [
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

    const result = await adapter.generateReply(tenant, RANDOM_PROFILE, [
      {
        role: 'user',
        content: 'Hola',
        timestamp: '2026-11-20T10:00:00Z',
      },
    ]);

    expect(result.handoffReady).toBe(true);
    expect(result.replyText).toContain('RANDOM');
  });

  it('extracts only a structured qualification object using the tenant credentials', async () => {
    const tenantWithKey = {
      ...tenant,
      aiApiKey: 'sk-or-v1-synthetic-tenant-key',
    };
    mockCreate.mockResolvedValueOnce({
      choices: [{ message: { content: '{ "product": "figura" }' } }],
    });

    await expect(
      adapter.extractQualification(tenantWithKey, 'random', [
        {
          role: 'user',
          content: 'Quiero una figura',
          timestamp: '2026-11-20T10:00:00Z',
        },
      ]),
    ).resolves.toEqual({ available: true, fields: { product: 'figura' } });

    expect(OpenAI).toHaveBeenCalledWith(
      expect.objectContaining({
        apiKey: 'sk-or-v1-synthetic-tenant-key',
      }),
    );
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        messages: [
          {
            role: 'system',
            content: expect.stringContaining('product = producto concreto'),
          },
          { role: 'user', content: 'Quiero una figura' },
        ],
      }),
      expect.objectContaining({ timeout: 30_000 }),
    );
  });

  it('rejects a non-object extraction response instead of treating it as qualification', async () => {
    mockCreate.mockResolvedValueOnce({
      choices: [{ message: { content: '["campo sin validar"]' } }],
    });
    await expect(
      adapter.extractQualification(tenant, 'random', []),
    ).resolves.toEqual({ available: false });
  });

  it('recovers a short name after an empty truncated completion', async () => {
    mockCreate
      .mockResolvedValueOnce({
        choices: [{ finish_reason: 'length', message: { content: '' } }],
      })
      .mockResolvedValueOnce({
        choices: [
          {
            finish_reason: 'stop',
            message: { content: '{"name":"Luz Prado"}' },
          },
        ],
      });

    const result = await adapter.extractQualification(tenant, 'puntocode', [
      {
        role: 'assistant',
        content: '¿Cómo te llamás? ¿Cuál es tu empresa o rubro?',
        timestamp: '2026-11-20T10:00:00Z',
      },
      {
        role: 'user',
        content: 'Luz Prado',
        timestamp: '2026-11-20T10:01:00Z',
      },
    ]);

    expect(result).toEqual({ available: true, fields: { name: 'Luz Prado' } });
    expect(mockCreate).toHaveBeenCalledTimes(2);
  });

  it('falls back to prompt-only extraction when json_schema is rejected with 400', async () => {
    mockCreate
      .mockRejectedValueOnce(
        Object.assign(new Error('Unsupported'), { status: 400 }),
      )
      .mockResolvedValueOnce({
        choices: [
          { finish_reason: 'stop', message: { content: '{"name":"Ana"}' } },
        ],
      });

    const result = await adapter.extractQualification(tenant, 'puntocode', [
      { role: 'user', content: 'Ana', timestamp: '2026-11-20T10:00:00Z' },
    ]);

    expect(result).toEqual({ available: true, fields: { name: 'Ana' } });
    expect(mockCreate).toHaveBeenCalledTimes(2);
    expect(mockCreate.mock.calls[0][0]).toHaveProperty('response_format');
    expect(mockCreate.mock.calls[1][0]).not.toHaveProperty('response_format');
  });

  it('stops immediately on 401 authentication failure during extraction', async () => {
    mockCreate.mockRejectedValueOnce(
      Object.assign(new Error('Unauthorized'), { status: 401 }),
    );

    const result = await adapter.extractQualification(tenant, 'puntocode', [
      { role: 'user', content: 'Ana', timestamp: '2026-11-20T10:00:00Z' },
    ]);

    expect(result).toEqual({ available: false });
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });

  it('generates a guided reply combining profile systemPrompt and turn directive', async () => {
    mockCreate.mockResolvedValueOnce({
      choices: [
        {
          message: {
            content:
              '¡Hola Juan! Contanos de qué rubro es tu empresa. [HANDOFF_READY]',
          },
        },
      ],
    });

    const result = await adapter.generateGuidedReply(
      tenant,
      RANDOM_PROFILE,
      [{ role: 'user', content: 'Juan', timestamp: '2026-11-20T10:00:00Z' }],
      'Pedí el rubro.',
    );

    expect(result).toEqual({
      available: true,
      replyText: '¡Hola Juan! Contanos de qué rubro es tu empresa.',
    });
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        messages: expect.arrayContaining([
          {
            role: 'system',
            content: expect.stringContaining(
              'Directiva de este turno:\nPedí el rubro.',
            ),
          },
        ]),
      }),
      expect.objectContaining({ timeout: 20_000 }),
    );
  });

  it('returns available false when guided reply fails', async () => {
    mockCreate.mockRejectedValueOnce(new Error('Timeout'));

    const result = await adapter.generateGuidedReply(
      tenant,
      RANDOM_PROFILE,
      [{ role: 'user', content: 'Hola', timestamp: '2026-11-20T10:00:00Z' }],
      'Saludá.',
    );

    expect(result).toEqual({ available: false });
  });
});
