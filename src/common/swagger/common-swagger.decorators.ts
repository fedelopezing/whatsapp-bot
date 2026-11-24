import { applyDecorators } from '@nestjs/common';
import {
  ApiParam,
  ApiSecurity,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ErrorResponseDto } from './error-response.dto';

/**
 * Applies `x-api-key` security metadata and standard 401 documentation for admin routes.
 */
export function ApiAdminAuth(): ClassDecorator & MethodDecorator {
  return applyDecorators(
    ApiSecurity('x-api-key'),
    ApiUnauthorizedResponse({
      description: 'API key administrativa faltante o inválida.',
      type: ErrorResponseDto,
    }),
  );
}

/**
 * Documents a UUID path parameter in Swagger/OpenAPI.
 */
export function ApiUuidParam(
  name: string,
  description: string,
): MethodDecorator {
  return applyDecorators(
    ApiParam({
      name,
      description,
      schema: { type: 'string', format: 'uuid' },
      example: '00000000-0000-4000-8000-000000000001',
    }),
  );
}
