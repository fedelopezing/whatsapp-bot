import { Tenant } from '../../domain/models/tenant.model';
import { WhatsappTenantOrmEntity } from './whatsapp-tenant.orm-entity';

export class TenantMapper {
  static toDomain(entity: WhatsappTenantOrmEntity): Tenant {
    return {
      id: entity.id,
      slug: entity.slug,
      name: entity.name,
      phoneNumberId: entity.phoneNumberId,
      displayPhoneNumber: entity.displayPhoneNumber,
      whatsappAccessToken: entity.whatsappAccessToken,
      aiApiKey: entity.aiApiKey,
      aiModel: entity.aiModel,
      handoffTtlHours: entity.handoffTtlHours,
      notificationEmails: [...(entity.notificationEmails ?? [])],
      notificationWhatsapp: entity.notificationWhatsapp,
      welcomeBody: entity.welcomeBody,
      welcomeFooter: entity.welcomeFooter,
      profiles: [...(entity.profiles ?? [])],
      isActive: entity.isActive,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
