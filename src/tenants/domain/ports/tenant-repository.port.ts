import { CreateTenantInput, Tenant } from '../models/tenant.model';

export const TENANT_REPOSITORY = Symbol('TENANT_REPOSITORY');

export type NewTenantRecord = Omit<Tenant, 'id' | 'createdAt' | 'updatedAt'>;

export interface TenantRepositoryPort {
  findAll(): Promise<Tenant[]>;
  findById(id: string): Promise<Tenant | null>;
  findBySlug(slug: string): Promise<Tenant | null>;
  findByPhoneNumberId(phoneNumberId: string): Promise<Tenant | null>;
  findActiveByPhoneNumberId(phoneNumberId: string): Promise<Tenant | null>;
  findDuplicate(slug: string, phoneNumberId: string): Promise<Tenant | null>;
  create(input: NewTenantRecord): Promise<Tenant>;
  save(tenant: Tenant): Promise<Tenant>;
  updatePhoneNumberIfUnconfigured(
    id: string,
    unconfiguredPhoneNumberId: string,
    phoneNumberId: string,
  ): Promise<Tenant>;
  insertIfSlugMissing(
    seed: NewTenantRecord,
  ): Promise<{ inserted: boolean; tenant: Tenant }>;
}

export type NormalizedCreateTenantInput = CreateTenantInput;
