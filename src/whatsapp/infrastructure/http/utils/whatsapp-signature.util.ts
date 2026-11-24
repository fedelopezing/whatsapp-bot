import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  InvalidWebhookSignatureError,
  InvalidWebhookVerificationError,
  WebhookUnavailableError,
} from '../../../domain/errors/whatsapp.errors';

/**
 * Validates Meta's webhook verification handshake (`GET /whatsapp/webhook`).
 */
export function verifyMetaWebhookChallenge(
  mode: string | undefined,
  token: string | undefined,
  challenge: string | undefined,
  expectedToken: string | undefined,
): string {
  const cleanExpected = expectedToken?.trim() || '';
  if (mode === 'subscribe' && cleanExpected && token === cleanExpected) {
    return challenge || '';
  }

  throw new InvalidWebhookVerificationError();
}

/**
 * Verifies Meta's `X-Hub-Signature-256` HMAC-SHA256 signature in constant time.
 */
export function verifyMetaWebhookSignature(
  rawBody: Buffer | undefined,
  signatureHeader: string | string[] | undefined,
  appSecret: string | undefined,
): void {
  const secret = appSecret?.trim();
  if (!secret) {
    throw new WebhookUnavailableError();
  }

  if (
    !rawBody ||
    typeof signatureHeader !== 'string' ||
    !/^sha256=[a-f0-9]{64}$/i.test(signatureHeader)
  ) {
    throw new InvalidWebhookSignatureError();
  }

  const expected = createHmac('sha256', secret).update(rawBody).digest();
  const provided = Buffer.from(signatureHeader.slice('sha256='.length), 'hex');

  if (!timingSafeEqual(expected, provided)) {
    throw new InvalidWebhookSignatureError();
  }
}
