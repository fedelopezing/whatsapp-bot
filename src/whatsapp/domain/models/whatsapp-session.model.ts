export enum WhatsappSessionStatus {
  ACTIVE_BOT = 'ACTIVE_BOT',
  AWAITING_PROFILE = 'AWAITING_PROFILE',
  HUMAN_HANDOFF = 'HUMAN_HANDOFF',
}

export interface WhatsappChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  profileId?: string;
  contextId?: string;
  numericProfileFallback?: boolean;
}

export interface WhatsappProfileContext {
  id: string;
  fields: Record<string, string>;
}

export interface WhatsappSession {
  id: string;
  tenantId: string;
  phoneNumber: string;
  contactName: string | null;
  activeProfileId: string | null;
  status: WhatsappSessionStatus;
  messages: WhatsappChatMessage[];
  leadSummary: string | null;
  handoffReason?: string | null;
  profileContext?: WhatsappProfileContext | null;
  version?: number;
  handoffAt: Date | null;
  lastInteractionAt: Date;
  createdAt: Date;
  updatedAt: Date;
}
