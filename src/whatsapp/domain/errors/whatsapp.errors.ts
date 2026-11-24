import { DomainError } from '../../../common/errors/domain.error';

export class SessionNotFoundError extends DomainError {
  readonly code = 'WHATSAPP_SESSION_NOT_FOUND';

  constructor(sessionId: string) {
    super(`Session "${sessionId}" not found`);
  }
}

export class InvalidWebhookEnvelopeError extends DomainError {
  readonly code = 'WHATSAPP_INVALID_WEBHOOK_ENVELOPE';

  constructor(message = 'Invalid WhatsApp webhook envelope') {
    super(message);
  }
}

export class InvalidWebhookVerificationError extends DomainError {
  readonly code = 'WHATSAPP_INVALID_WEBHOOK_VERIFICATION';

  constructor(message = 'Invalid webhook verification token') {
    super(message);
  }
}

export class InvalidWebhookSignatureError extends DomainError {
  readonly code = 'WHATSAPP_INVALID_WEBHOOK_SIGNATURE';

  constructor(message = 'Invalid WhatsApp webhook signature') {
    super(message);
  }
}

export class WebhookUnavailableError extends DomainError {
  readonly code = 'WHATSAPP_WEBHOOK_UNAVAILABLE';

  constructor(message = 'WhatsApp webhook unavailable') {
    super(message);
  }
}

export class InboundStorageUnavailableError extends DomainError {
  readonly code = 'WHATSAPP_INBOUND_STORAGE_UNAVAILABLE';

  constructor(message = 'WhatsApp inbound storage unavailable') {
    super(message);
  }
}

export class CloudApiRejectedMessageError extends DomainError {
  readonly code = 'WHATSAPP_CLOUD_API_REJECTED';

  constructor(message = 'WhatsApp Cloud API rejected the message') {
    super(message);
  }
}

export class CloudApiUnavailableError extends DomainError {
  readonly code = 'WHATSAPP_CLOUD_API_UNAVAILABLE';

  constructor(message = 'WhatsApp Cloud API request failed') {
    super(message);
  }
}
