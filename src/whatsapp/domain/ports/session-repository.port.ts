import { WhatsappSession } from '../models/whatsapp-session.model';

export const WHATSAPP_SESSION_REPOSITORY = Symbol(
  'WHATSAPP_SESSION_REPOSITORY',
);

export type NewWhatsappSessionRecord = Omit<
  WhatsappSession,
  'id' | 'createdAt' | 'updatedAt'
>;

export interface WhatsappSessionRepositoryPort {
  findRecent(tenantId?: string, limit?: number): Promise<WhatsappSession[]>;
  findById(sessionId: string): Promise<WhatsappSession | null>;
  findByTenantAndPhone(
    tenantId: string,
    phoneNumber: string,
  ): Promise<WhatsappSession | null>;
  createDraft(input: NewWhatsappSessionRecord): WhatsappSession;
  save(session: WhatsappSession): Promise<WhatsappSession>;
}
