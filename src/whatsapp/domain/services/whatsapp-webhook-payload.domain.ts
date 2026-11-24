import { InvalidWebhookEnvelopeError } from '../errors/whatsapp.errors';
import {
  NormalizedInboundEvent,
  WhatsappIncomingMessage,
} from '../models/whatsapp-inbound.model';

function record(value: unknown): Record<string, unknown> | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return undefined;
  }
  return Object.fromEntries(Object.entries(value));
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

function list(value: unknown): unknown[] {
  if (value === undefined) return [];
  if (Array.isArray(value)) return value;
  throw new InvalidWebhookEnvelopeError();
}

function media(value: unknown) {
  const data = record(value);
  const id = text(data?.id);
  if (!id) return undefined;
  return { id, caption: text(data?.caption) };
}

function normalizeMessage(
  raw: Record<string, unknown>,
): WhatsappIncomingMessage | undefined {
  const type = text(raw.type);
  const from = text(raw.from);
  const id = text(raw.id);
  if (!from || !/^\d{1,30}$/.test(from) || !id?.trim() || id.length > 255) {
    return undefined;
  }

  const base = { type, from, id, timestamp: text(raw.timestamp) };
  switch (type) {
    case 'text': {
      const body = text(record(raw.text)?.body);
      return body?.trim() ? { ...base, text: { body } } : undefined;
    }
    case 'interactive': {
      const interactive = record(raw.interactive);
      const replyType = text(interactive?.type);
      if (replyType !== 'button_reply' && replyType !== 'list_reply') {
        return undefined;
      }
      const reply = record(interactive?.[replyType]);
      const replyId = text(reply?.id);
      if (!replyId) return undefined;
      return {
        ...base,
        interactive: {
          type: replyType,
          [replyType]: { id: replyId, title: text(reply?.title) },
        },
      };
    }
    case 'button': {
      const button = record(raw.button);
      const payload = text(button?.payload);
      return payload
        ? { ...base, button: { payload, text: text(button?.text) } }
        : undefined;
    }
    case 'image':
    case 'audio':
    case 'video':
    case 'sticker':
    case 'document': {
      const attachment = media(raw[type]);
      if (!attachment) return undefined;
      return {
        ...base,
        [type]: { ...attachment, filename: text(record(raw[type])?.filename) },
      };
    }
    default:
      return undefined;
  }
}

export function extractInboundMessages(
  payload: unknown,
): NormalizedInboundEvent[] {
  const root = record(payload);
  if (
    root?.object !== 'whatsapp_business_account' ||
    !Array.isArray(root.entry)
  ) {
    throw new InvalidWebhookEnvelopeError();
  }

  const result: NormalizedInboundEvent[] = [];
  for (const entry of root.entry) {
    for (const item of list(record(entry)?.changes)) {
      const change = record(item);
      if (change?.field !== 'messages') continue;
      const value = record(change.value);
      const phoneNumberId = text(record(value?.metadata)?.phone_number_id);
      if (!phoneNumberId || !/^\d{1,80}$/.test(phoneNumberId)) continue;

      const contactNames = new Map<string, string>();
      for (const rawContact of list(value?.contacts)) {
        const contact = record(rawContact);
        const phone = text(contact?.wa_id);
        const name = text(record(contact?.profile)?.name)?.trim().slice(0, 120);
        if (phone && name) contactNames.set(phone, name);
      }

      for (const messageItem of list(value?.messages)) {
        const raw = record(messageItem);
        if (!raw) continue;
        const message = normalizeMessage(raw);
        if (!message?.from || !message.id) continue;
        result.push({
          phoneNumberId,
          phoneNumber: message.from,
          providerMessageId: message.id,
          payload: { message, contactName: contactNames.get(message.from) },
        });
      }
    }
  }
  return result;
}
