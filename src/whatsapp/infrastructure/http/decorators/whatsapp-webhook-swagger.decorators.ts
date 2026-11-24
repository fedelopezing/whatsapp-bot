import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiForbiddenResponse,
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiServiceUnavailableResponse,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../../../../common/swagger/error-response.dto';
import {
  WHATSAPP_WEBHOOK_BODY_SCHEMA,
  WhatsappWebhookAckDto,
} from '../dto/whatsapp-webhook.dto';

export function ApiVerifyWhatsappWebhook(): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'Verificación de Webhook de WhatsApp Cloud API' }),
    ApiQuery({
      name: 'hub.mode',
      required: true,
      type: String,
      example: 'subscribe',
    }),
    ApiQuery({
      name: 'hub.verify_token',
      required: true,
      type: String,
      example: 'synthetic-verify-token',
    }),
    ApiQuery({
      name: 'hub.challenge',
      required: true,
      type: String,
      example: '1234567890',
    }),
    ApiOkResponse({
      description: 'Devuelve el parámetro hub.challenge como texto plano.',
      schema: { type: 'string', example: '1234567890' },
    }),
    ApiForbiddenResponse({
      description: 'Token o modo de verificación inválido.',
      type: ErrorResponseDto,
    }),
  );
}

export function ApiReceiveWhatsappWebhook(): MethodDecorator {
  return applyDecorators(
    ApiOperation({
      summary: 'Recepción multi-tenant de mensajes de WhatsApp Cloud API',
    }),
    ApiHeader({
      name: 'X-Hub-Signature-256',
      required: true,
      description: 'Firma HMAC-SHA256 de Meta sobre el cuerpo crudo.',
      example:
        'sha256=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    }),
    ApiBody({
      description: 'Sobre JSON enviado por Meta WhatsApp Cloud API.',
      schema: WHATSAPP_WEBHOOK_BODY_SCHEMA,
    }),
    ApiOkResponse({
      description: 'Lote admitido o reconocido sin errores.',
      type: WhatsappWebhookAckDto,
    }),
    ApiBadRequestResponse({
      description: 'Sobre JSON inválido.',
      type: ErrorResponseDto,
    }),
    ApiForbiddenResponse({
      description: 'Firma HMAC X-Hub-Signature-256 faltante o inválida.',
      type: ErrorResponseDto,
    }),
    ApiServiceUnavailableResponse({
      description:
        'Secreto del webhook no configurado o bandeja de entrada no disponible.',
      type: ErrorResponseDto,
    }),
  );
}
