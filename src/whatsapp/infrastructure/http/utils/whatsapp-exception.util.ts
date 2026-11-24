import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  InternalServerErrorException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  CloudApiRejectedMessageError,
  CloudApiUnavailableError,
  InboundStorageUnavailableError,
  InvalidWebhookEnvelopeError,
  InvalidWebhookSignatureError,
  InvalidWebhookVerificationError,
  SessionNotFoundError,
  WebhookUnavailableError,
} from '../../../domain/errors/whatsapp.errors';

/**
 * Translates WhatsApp domain/adapter errors into safe HTTP exceptions.
 */
export function mapWhatsappErrorToHttp(error: unknown): HttpException {
  if (error instanceof HttpException) {
    return error;
  }

  if (error instanceof InvalidWebhookEnvelopeError) {
    return new BadRequestException(error.message);
  }

  if (
    error instanceof InvalidWebhookVerificationError ||
    error instanceof InvalidWebhookSignatureError
  ) {
    return new ForbiddenException(error.message);
  }

  if (error instanceof SessionNotFoundError) {
    return new NotFoundException(error.message);
  }

  if (
    error instanceof WebhookUnavailableError ||
    error instanceof InboundStorageUnavailableError ||
    error instanceof CloudApiRejectedMessageError ||
    error instanceof CloudApiUnavailableError
  ) {
    return new ServiceUnavailableException(error.message);
  }

  return new InternalServerErrorException(
    'Unexpected WhatsApp operation error',
  );
}

/**
 * Wraps an HTTP WhatsApp operation so controllers remain free of boilerplate try/catch blocks.
 */
export async function executeWhatsappHttp<T>(
  operation: () => Promise<T>,
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    throw mapWhatsappErrorToHttp(error);
  }
}
