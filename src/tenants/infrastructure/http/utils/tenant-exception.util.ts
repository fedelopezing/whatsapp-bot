import {
  ConflictException,
  HttpException,
  InternalServerErrorException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  TenantConflictError,
  TenantNotFoundError,
  TenantPersistenceError,
} from '../../../domain/errors/tenant.errors';

/**
 * Translates tenant domain or persistence errors into safe HTTP exceptions.
 */
export function mapTenantErrorToHttp(error: unknown): HttpException {
  if (error instanceof HttpException) {
    return error;
  }

  if (error instanceof TenantNotFoundError) {
    return new NotFoundException(error.message);
  }

  if (error instanceof TenantConflictError) {
    return new ConflictException(error.message);
  }

  if (error instanceof TenantPersistenceError) {
    return new ServiceUnavailableException(error.message);
  }

  const pgCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : undefined;

  if (pgCode === '23505') {
    return new ConflictException('Tenant slug or phoneNumberId already exists');
  }

  return new InternalServerErrorException('Unexpected tenant operation error');
}

/**
 * Wraps an HTTP tenant operation so controllers remain free of boilerplate try/catch blocks.
 */
export async function executeTenantHttp<T>(
  operation: () => Promise<T>,
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    throw mapTenantErrorToHttp(error);
  }
}
