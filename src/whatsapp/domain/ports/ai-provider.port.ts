import { WhatsappChatMessage } from '../models/whatsapp-session.model';
import {
  WhatsappTenantConfig,
  WhatsappTenantProfile,
} from '../models/whatsapp-tenant-config.model';

export const WHATSAPP_AI_PROVIDER_PORT = Symbol('WHATSAPP_AI_PROVIDER_PORT');

export type PilotProfile = 'puntocode' | 'random';

export interface WhatsappAiReply {
  replyText: string;
  handoffReady: boolean;
}

export type QualificationResult =
  { available: true; fields: unknown } | { available: false };

export type GuidedReplyResult =
  { available: true; replyText: string } | { available: false };

export interface WhatsappAiProviderPort {
  extractQualification(
    tenant: WhatsappTenantConfig,
    profile: PilotProfile,
    history: WhatsappChatMessage[],
  ): Promise<QualificationResult>;

  generateGuidedReply(
    tenant: WhatsappTenantConfig,
    profile: WhatsappTenantProfile,
    history: WhatsappChatMessage[],
    directive: string,
  ): Promise<GuidedReplyResult>;

  generateReply(
    tenant: WhatsappTenantConfig,
    profile: WhatsappTenantProfile,
    history: WhatsappChatMessage[],
  ): Promise<WhatsappAiReply>;
}
