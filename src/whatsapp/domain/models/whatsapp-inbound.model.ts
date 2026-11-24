export interface WhatsappContactProfile {
  profile?: {
    name?: string;
  };
  wa_id?: string;
}

export interface WhatsappInteractiveReply {
  type?: 'button_reply' | 'list_reply' | string;
  button_reply?: {
    id?: string;
    title?: string;
  };
  list_reply?: {
    id?: string;
    title?: string;
    description?: string;
  };
}

export interface WhatsappIncomingMessage {
  from?: string;
  id?: string;
  timestamp?: string;
  type?:
    | 'text'
    | 'interactive'
    | 'button'
    | 'image'
    | 'audio'
    | 'document'
    | 'video'
    | 'sticker'
    | string;
  text?: {
    body?: string;
  };
  interactive?: WhatsappInteractiveReply;
  button?: {
    payload?: string;
    text?: string;
  };
  image?: {
    id?: string;
    caption?: string;
    mime_type?: string;
  };
  document?: {
    id?: string;
    filename?: string;
    caption?: string;
  };
  audio?: {
    id?: string;
    voice?: boolean;
  };
  video?: {
    id?: string;
    caption?: string;
  };
  sticker?: {
    id?: string;
  };
}

export interface WhatsappWebhookValue {
  messaging_product?: string;
  metadata?: {
    display_phone_number?: string;
    phone_number_id?: string;
  };
  contacts?: WhatsappContactProfile[];
  messages?: WhatsappIncomingMessage[];
  statuses?: Array<{
    id?: string;
    status?: string;
    timestamp?: string;
    recipient_id?: string;
  }>;
}

export interface WhatsappWebhookChange {
  field?: string;
  value?: WhatsappWebhookValue;
}

export interface WhatsappWebhookEntry {
  id?: string;
  changes?: WhatsappWebhookChange[];
}

export interface WhatsappWebhookPayload {
  object?: string;
  entry?: WhatsappWebhookEntry[];
}

export interface WhatsappInboundPayload {
  message: WhatsappIncomingMessage;
  contactName?: string;
}

export interface NormalizedInboundEvent {
  phoneNumberId: string;
  providerMessageId: string;
  phoneNumber: string;
  payload: WhatsappInboundPayload;
}

export interface NewInboundEventRecord {
  tenantId: string;
  providerMessageId: string;
  phoneNumber: string;
  payload: WhatsappInboundPayload;
}

export type InboundEventStatus =
  'pending' | 'processing' | 'completed' | 'failed';

export interface WhatsappInboundEvent {
  id: string;
  tenantId: string;
  providerMessageId: string;
  phoneNumber: string;
  payload: WhatsappInboundPayload;
  status: InboundEventStatus;
  attempts: number;
  receivedAt: Date;
  leaseExpiresAt: Date | null;
}
