export type OutboundEffectStatus =
  'pending' | 'processing' | 'sent' | 'uncertain' | 'failed';

export type OutboundChannel = 'email' | 'whatsapp';

export interface WhatsappOutboundEffect {
  id: string;
  inboundEventId: string;
  purpose: string;
  channel: OutboundChannel;
  recipient: string;
  payload: Record<string, unknown>;
  status: OutboundEffectStatus;
  attempts: number;
  nextAttemptAt: Date;
  providerReference: string | null;
}

export interface NewOutboundEffectRecord {
  inboundEventId: string;
  purpose: string;
  channel: OutboundChannel;
  recipient: string;
  payload: Record<string, unknown>;
}
