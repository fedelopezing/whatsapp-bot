import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { cleanEnvValue } from '../../../common/utils/env.util';
import { WhatsappChatMessage } from '../../domain/models/whatsapp-session.model';
import {
  WhatsappTenantConfig,
  WhatsappTenantProfile,
} from '../../domain/models/whatsapp-tenant-config.model';
import {
  GuidedReplyResult,
  PilotProfile,
  QualificationResult,
  WhatsappAiProviderPort,
  WhatsappAiReply,
} from '../../domain/ports/ai-provider.port';
import {
  HANDOFF_MARKER,
  qualificationJsonSchema,
  qualificationPrompt,
} from '../../domain/services/whatsapp-profile-qualification.domain';
import { logProviderFailure } from './utils/provider-error.util';

const EXTRACTION_MAX_TOKENS = 1024;
const EXTRACTION_TIMEOUT_MS = 30_000;
const EXTRACTION_MAX_ATTEMPTS = 2;
const GUIDED_REPLY_MAX_TOKENS = 550;
const GUIDED_REPLY_TIMEOUT_MS = 20_000;

@Injectable()
export class OpenRouterAiAdapter implements WhatsappAiProviderPort {
  private readonly logger = new Logger(OpenRouterAiAdapter.name);
  private readonly clientCache = new Map<string, OpenAI>();

  constructor(private readonly configService: ConfigService) {}

  async extractQualification(
    tenant: WhatsappTenantConfig,
    profile: PilotProfile,
    history: WhatsappChatMessage[],
  ): Promise<QualificationResult> {
    const apiKey = this.resolveApiKey(tenant);
    if (!apiKey) return { available: false };

    const client = this.getClient(apiKey);
    const model = this.resolveModel(tenant);
    const messages = [
      { role: 'system' as const, content: qualificationPrompt(profile) },
      ...history.slice(-12).map(({ role, content }) => ({ role, content })),
    ];
    let useStructuredSchema = true;

    for (let attempt = 1; attempt <= EXTRACTION_MAX_ATTEMPTS; attempt++) {
      try {
        const completion = await client.chat.completions.create(
          {
            model,
            messages,
            temperature: 0,
            max_tokens: EXTRACTION_MAX_TOKENS,
            ...(useStructuredSchema
              ? {
                  response_format: {
                    type: 'json_schema' as const,
                    json_schema: {
                      name: 'qualification_extraction',
                      strict: true,
                      schema: qualificationJsonSchema(profile),
                    },
                  },
                }
              : {}),
          },
          { timeout: EXTRACTION_TIMEOUT_MS },
        );

        const choice = completion?.choices?.[0];
        const raw = choice?.message?.content?.trim();
        if (!raw) {
          continue;
        }

        const parsed = this.parseQualificationJson(raw);
        if (parsed) {
          return { available: true, fields: parsed };
        }
      } catch (error) {
        const status = this.readHttpStatus(error);
        if (status === 401 || status === 403) {
          break;
        }
        if (useStructuredSchema && (status === 400 || status === 422)) {
          useStructuredSchema = false;
        }
      }
    }

    this.logger.warn(
      `OpenRouter qualification unavailable for tenant "${tenant.slug}" (${profile})`,
    );
    return { available: false };
  }

  async generateGuidedReply(
    tenant: WhatsappTenantConfig,
    profile: WhatsappTenantProfile,
    history: WhatsappChatMessage[],
    directive: string,
  ): Promise<GuidedReplyResult> {
    const apiKey = this.resolveApiKey(tenant);
    if (!apiKey) {
      return { available: false };
    }

    const recentHistory = history.slice(-12).map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    try {
      const completion = await this.getClient(apiKey).chat.completions.create(
        {
          model: this.resolveModel(tenant),
          messages: [
            {
              role: 'system',
              content: `${profile.systemPrompt}\n\nDirectiva de este turno:\n${directive}`,
            },
            ...recentHistory,
          ],
          temperature: 0.45,
          max_tokens: GUIDED_REPLY_MAX_TOKENS,
        },
        { timeout: GUIDED_REPLY_TIMEOUT_MS },
      );

      const rawContent =
        completion?.choices?.[0]?.message?.content?.trim() || '';
      const replyText = rawContent.replace(HANDOFF_MARKER, '').trim();
      if (!replyText) {
        return { available: false };
      }

      return { available: true, replyText };
    } catch (error) {
      logProviderFailure(
        this.logger,
        'warn',
        `OpenRouter guided reply (${profile.id})`,
        tenant.slug,
        error,
      );
      return { available: false };
    }
  }

  async generateReply(
    tenant: WhatsappTenantConfig,
    profile: WhatsappTenantProfile,
    history: WhatsappChatMessage[],
  ): Promise<WhatsappAiReply> {
    const apiKey = this.resolveApiKey(tenant);
    if (!apiKey) {
      this.logger.warn(
        `Missing OpenRouter API key for tenant "${tenant.slug}"; falling back to handoff`,
      );
      return this.buildFallbackReply(profile);
    }

    const recentHistory = history.slice(-12).map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    try {
      const completion = await this.getClient(apiKey).chat.completions.create({
        model: this.resolveModel(tenant),
        messages: [
          { role: 'system', content: profile.systemPrompt },
          ...recentHistory,
        ],
        temperature: 0.4,
        max_tokens: 450,
      });

      const rawContent = completion.choices[0]?.message?.content?.trim() || '';
      if (!rawContent) {
        return this.buildFallbackReply(profile);
      }

      const handoffReady = rawContent.includes(HANDOFF_MARKER);
      const replyText = rawContent.replace(HANDOFF_MARKER, '').trim();

      return {
        replyText: replyText || this.buildFallbackReply(profile).replyText,
        handoffReady,
      };
    } catch (error) {
      logProviderFailure(
        this.logger,
        'error',
        `OpenRouter error (${profile.id})`,
        tenant.slug,
        error,
      );
      return this.buildFallbackReply(profile);
    }
  }

  private resolveModel(tenant: WhatsappTenantConfig): string {
    return (
      tenant.aiModel?.trim() ||
      this.configService.get<string>('WHATSAPP_AI_MODEL')?.trim() ||
      'openrouter/free'
    );
  }

  private resolveApiKey(tenant: WhatsappTenantConfig): string | null {
    const candidate =
      cleanEnvValue(tenant.aiApiKey, ['sk-or-v1-...', 'sk-or-v1-your-']) ||
      cleanEnvValue(this.configService.get<string>('OPENROUTER_API_KEY'), [
        'sk-or-v1-...',
        'sk-or-v1-your-',
      ]);

    return candidate ?? null;
  }

  private parseQualificationJson(raw: string): Record<string, unknown> | null {
    try {
      const fields: unknown = JSON.parse(
        raw.replace(/^```(?:json)?\s*|\s*```$/gi, ''),
      );
      if (
        fields === null ||
        typeof fields !== 'object' ||
        Array.isArray(fields)
      ) {
        return null;
      }
      return fields as Record<string, unknown>;
    } catch {
      return null;
    }
  }

  private readHttpStatus(error: unknown): number | undefined {
    if (error && typeof error === 'object' && 'status' in error) {
      const status = (error as { status?: unknown }).status;
      return typeof status === 'number' ? status : undefined;
    }
    return undefined;
  }

  private getClient(apiKey: string): OpenAI {
    const existing = this.clientCache.get(apiKey);
    if (existing) {
      return existing;
    }

    const client = new OpenAI({
      apiKey,
      baseURL: 'https://openrouter.ai/api/v1',
      maxRetries: 0,
      defaultHeaders: {
        'HTTP-Referer': 'https://www.puntocode.com.py',
        'X-Title': 'Puntocode Multi-Tenant WhatsApp Bot',
      },
    });
    this.clientCache.set(apiKey, client);
    return client;
  }

  private buildFallbackReply(profile: WhatsappTenantProfile): WhatsappAiReply {
    return {
      replyText:
        `¡Gracias por tu mensaje! Ya recibimos tu consulta para *${profile.name}*. ` +
        'Le pasé los detalles a un asesor para que te responda personalmente por acá en breve.',
      handoffReady: true,
    };
  }
}
