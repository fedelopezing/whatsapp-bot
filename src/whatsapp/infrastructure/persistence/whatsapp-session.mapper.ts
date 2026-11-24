import { WhatsappSession } from '../../domain/models/whatsapp-session.model';
import { WhatsappSessionOrmEntity } from './whatsapp-session.orm-entity';

export class WhatsappSessionMapper {
  static toDomain(entity: WhatsappSessionOrmEntity): WhatsappSession {
    return {
      id: entity.id,
      tenantId: entity.tenantId,
      phoneNumber: entity.phoneNumber,
      contactName: entity.contactName,
      activeProfileId: entity.activeProfileId,
      status: entity.status,
      messages: [...(entity.messages ?? [])],
      leadSummary: entity.leadSummary,
      handoffReason: entity.handoffReason,
      profileContext: entity.profileContext
        ? {
            id: entity.profileContext.id,
            fields: { ...entity.profileContext.fields },
          }
        : entity.profileContext,
      version: entity.version,
      handoffAt: entity.handoffAt,
      lastInteractionAt: entity.lastInteractionAt,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
