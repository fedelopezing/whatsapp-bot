import { WhatsappSession } from '../models/whatsapp-session.model';
import { WhatsappTenantConfig } from '../models/whatsapp-tenant-config.model';

export const WHATSAPP_NOTIFICATION_PORT = Symbol('WHATSAPP_NOTIFICATION_PORT');

export interface ChannelDeliveryResult {
  status: 'sent' | 'failed' | 'uncertain';
  providerReference?: string;
}

export interface WhatsappNotificationPort {
  notifyHandoff(
    tenant: WhatsappTenantConfig,
    session: WhatsappSession,
    profileName: string,
    summary: string,
  ): Promise<void>;

  sendEmailAlert(
    tenant: WhatsappTenantConfig,
    recipient: string,
    contactName: string | null,
    phoneNumber: string,
    profileName: string,
    summary: string,
  ): Promise<ChannelDeliveryResult>;

  sendWhatsappAlert(
    tenant: WhatsappTenantConfig,
    recipient: string,
    summary: string,
  ): Promise<ChannelDeliveryResult>;
}
