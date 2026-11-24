import { WhatsappTenantConfig } from '../models/whatsapp-tenant-config.model';

export const WHATSAPP_TENANT_LOOKUP_PORT = Symbol(
  'WHATSAPP_TENANT_LOOKUP_PORT',
);

export interface WhatsappTenantLookupPort {
  resolveActiveByPhoneNumberId(
    phoneNumberId?: string,
  ): Promise<WhatsappTenantConfig | null>;
  findById(tenantId: string): Promise<WhatsappTenantConfig | null>;
}
