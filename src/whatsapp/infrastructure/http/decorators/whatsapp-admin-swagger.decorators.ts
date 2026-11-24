import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
} from '@nestjs/swagger';
import { ApiUuidParam } from '../../../../common/swagger/common-swagger.decorators';
import { ErrorResponseDto } from '../../../../common/swagger/error-response.dto';
import { WhatsappSessionResponseDto } from '../dto/whatsapp-session-response.dto';

export function ApiListWhatsappSessions(): MethodDecorator {
  return applyDecorators(
    ApiOperation({
      summary: 'Listar sesiones recientes de WhatsApp por tenant',
    }),
    ApiOkResponse({
      description: 'Listado de sesiones ordenadas por última interacción.',
      type: WhatsappSessionResponseDto,
      isArray: true,
    }),
    ApiBadRequestResponse({
      description: 'Parámetros de filtro inválidos.',
      type: ErrorResponseDto,
    }),
  );
}

export function ApiResetWhatsappSession(): MethodDecorator {
  return applyDecorators(
    ApiOperation({
      summary:
        'Reactivar manualmente el bot para una sesión en HUMAN_HANDOFF antes de las 24h',
    }),
    ApiUuidParam('sessionId', 'UUID de la sesión de WhatsApp'),
    ApiOkResponse({
      description: 'Sesión reactivada en modo ACTIVE_BOT.',
      type: WhatsappSessionResponseDto,
    }),
    ApiNotFoundResponse({
      description: 'Sesión no encontrada.',
      type: ErrorResponseDto,
    }),
  );
}
