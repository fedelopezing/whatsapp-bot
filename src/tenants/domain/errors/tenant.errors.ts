import { DomainError } from '../../../common/errors/domain.error';

export class TenantNotFoundError extends DomainError {
  readonly code = 'TENANT_NOT_FOUND';

  constructor(id: string) {
    super(`Tenant with id "${id}" not found`);
  }
}

export class TenantConflictError extends DomainError {
  readonly code = 'TENANT_CONFLICT';

  constructor(message: string) {
    super(message);
  }
}

export class TenantPersistenceError extends DomainError {
  readonly code = 'TENANT_PERSISTENCE_ERROR';

  constructor(message = 'Unable to persist tenant data') {
    super(message);
  }
}
