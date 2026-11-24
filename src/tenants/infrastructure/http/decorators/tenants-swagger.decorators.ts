import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
} from '@nestjs/swagger';
import { ApiUuidParam } from '../../../../common/swagger/common-swagger.decorators';
import { ErrorResponseDto } from '../../../../common/swagger/error-response.dto';
import { TenantResponseDto } from '../dto/tenant-response.dto';

export function ApiListTenants(): MethodDecorator {
  return applyDecorators(
    ApiOperation({
      summary: 'Listar todos los clientes (Tenants) configurados',
    }),
    ApiOkResponse({
      description: 'Listado de tenants sin credenciales sensibles.',
      type: TenantResponseDto,
      isArray: true,
    }),
  );
}

export function ApiGetTenant(): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'Obtener detalle de un Tenant por UUID' }),
    ApiUuidParam('id', 'UUID del tenant'),
    ApiOkResponse({
      description: 'Detalle del tenant solicitado.',
      type: TenantResponseDto,
    }),
    ApiNotFoundResponse({
      description: 'Tenant no encontrado.',
      type: ErrorResponseDto,
    }),
  );
}

export function ApiCreateTenant(): MethodDecorator {
  return applyDecorators(
    ApiOperation({
      summary: 'Dar de alta un nuevo cliente (Tenant) con 1 o más perfiles IA',
    }),
    ApiCreatedResponse({
      description: 'Tenant creado exitosamente.',
      type: TenantResponseDto,
    }),
    ApiBadRequestResponse({
      description: 'Payload de creación inválido.',
      type: ErrorResponseDto,
    }),
    ApiConflictResponse({
      description: 'Ya existe un tenant con ese slug o phoneNumberId.',
      type: ErrorResponseDto,
    }),
  );
}

export function ApiUpdateTenant(): MethodDecorator {
  return applyDecorators(
    ApiOperation({
      summary: 'Actualizar configuración o prompts de un Tenant',
    }),
    ApiUuidParam('id', 'UUID del tenant'),
    ApiOkResponse({
      description: 'Tenant actualizado exitosamente.',
      type: TenantResponseDto,
    }),
    ApiBadRequestResponse({
      description: 'Payload de actualización inválido.',
      type: ErrorResponseDto,
    }),
    ApiNotFoundResponse({
      description: 'Tenant no encontrado.',
      type: ErrorResponseDto,
    }),
    ApiConflictResponse({
      description: 'El slug o phoneNumberId ya está en uso.',
      type: ErrorResponseDto,
    }),
  );
}
