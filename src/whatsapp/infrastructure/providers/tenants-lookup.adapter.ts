import { Injectable } from '@nestjs/common';
import { TenantsService } from '../../../tenants/application/tenants.service';
import { WhatsappTenantConfig } from '../../domain/models/whatsapp-tenant-config.model';
import { WhatsappTenantLookupPort } from '../../domain/ports/tenant-lookup.port';

@Injectable()
export class TenantsLookupAdapter implements WhatsappTenantLookupPort {
  constructor(private readonly tenantsService: TenantsService) {}

  async resolveActiveByPhoneNumberId(
    phoneNumberId?: string,
  ): Promise<WhatsappTenantConfig | null> {
    const tenant =
      await this.tenantsService.resolveTenantByPhoneNumberId(phoneNumberId);
    return tenant ? this.mapTenant(tenant) : null;
  }

  async findById(tenantId: string): Promise<WhatsappTenantConfig | null> {
    try {
      const tenant = await this.tenantsService.findById(tenantId);
      return this.mapTenant(tenant);
    } catch {
      return null;
    }
  }

  private mapTenant(
    tenant: Awaited<ReturnType<TenantsService['findById']>>,
  ): WhatsappTenantConfig {
    return {
      id: tenant.id,
      slug: tenant.slug,
      name: tenant.name,
      phoneNumberId: tenant.phoneNumberId,
      displayPhoneNumber: tenant.displayPhoneNumber,
      whatsappAccessToken: tenant.whatsappAccessToken,
      aiApiKey: tenant.aiApiKey,
      aiModel: tenant.aiModel,
      handoffTtlHours: tenant.handoffTtlHours,
      notificationEmails: [...tenant.notificationEmails],
      notificationWhatsapp: tenant.notificationWhatsapp,
      welcomeBody: tenant.welcomeBody,
      welcomeFooter: tenant.welcomeFooter,
      profiles: tenant.profiles.map((profile) => ({ ...profile })),
      isActive: tenant.isActive,
    };
  }
}
