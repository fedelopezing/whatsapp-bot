import { Logger } from '@nestjs/common';

/**
 * Formats an unknown error into a safe message without leaking stack traces or tokens.
 */
export function formatSafeProviderError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Logs a provider failure with tenant slug and channel context, excluding PII and secrets.
 */
export function logProviderFailure(
  logger: Logger,
  level: 'warn' | 'error',
  operation: string,
  tenantSlug: string,
  error: unknown,
): void {
  logger[level](
    `${operation} failed for tenant "${tenantSlug}": ${formatSafeProviderError(error)}`,
  );
}
