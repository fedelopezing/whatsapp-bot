import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { HANDOFF_MARKER } from '../../tenants/constants/default-puntocode-random.seed';
import {
  TenantAiProfile,
  WhatsappTenant,
} from '../../tenants/entities/whatsapp-tenant.entity';
import { WhatsappChatMessage } from '../entities/whatsapp-session.entity';

export interface WhatsappAiReply {
  replyText: string;
  handoffReady: boolean;
}

@Injectable()
export class WhatsappAiService {
  private readonly logger = new Logger(WhatsappAiService.name);
  private readonly clientCache = new Map<string, OpenAI>();

  constructor(private readonly configService: ConfigService) {}

  async generateReply(
    tenant: WhatsappTenant,
    profile: TenantAiProfile,
    history: WhatsappChatMessage[],
  ): Promise<WhatsappAiReply> {
    const apiKey = this.resolveApiKey(tenant);
    if (!apiKey) {
      this.logger.warn(
        `Missing OpenRouter API key for tenant "${tenant.slug}"; falling back to handoff`,
      );
      return this.buildFallbackReply(profile);
    }

    const model =
      tenant.aiModel?.trim() ||
      this.configService.get<string>('WHATSAPP_AI_MODEL')?.trim() ||
      'openrouter/free';

    const recentHistory = history.slice(-12).map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    try {
      const client = this.getClient(apiKey);
      const completion = await client.chat.completions.create({
        model,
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
      const errMsg = error instanceof Error ? error.message : String(error);
      this.logger.error(
        `OpenRouter error for tenant "${tenant.slug}" (${profile.id}): ${errMsg}`,
      );
      return this.buildFallbackReply(profile);
    }
  }

  private resolveApiKey(tenant: WhatsappTenant): string | null {
    const candidate =
      tenant.aiApiKey?.trim() ||
      this.configService.get<string>('OPENROUTER_API_KEY')?.trim() ||
      '';

    if (
      !candidate ||
      candidate === 'sk-or-v1-...' ||
      candidate.startsWith('sk-or-v1-your-')
    ) {
      return null;
    }

    return candidate;
  }

  private getClient(apiKey: string): OpenAI {
    const existing = this.clientCache.get(apiKey);
    if (existing) {
      return existing;
    }

    const client = new OpenAI({
      apiKey,
      baseURL: 'https://openrouter.ai/api/v1',
      defaultHeaders: {
        'HTTP-Referer': 'https://www.puntocode.com.py',
        'X-Title': 'Puntocode Multi-Tenant WhatsApp Bot',
      },
    });
    this.clientCache.set(apiKey, client);
    return client;
  }

  private buildFallbackReply(profile: TenantAiProfile): WhatsappAiReply {
    return {
      replyText:
        `¡Gracias por tu mensaje! Ya recibimos tu consulta para *${profile.name}*. ` +
        'Le pasé los detalles a un asesor para que te responda personalmente por acá en breve.',
      handoffReady: true,
    };
  }
}
