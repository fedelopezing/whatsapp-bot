import { WhatsappTenantConfig } from '../models/whatsapp-tenant-config.model';

export const WHATSAPP_CLOUD_API_PORT = Symbol('WHATSAPP_CLOUD_API_PORT');

export interface InteractiveOptionButton {
  id: string;
  title: string;
}

export type ProfileMenuDelivery = 'interactive' | 'numeric';

export interface WhatsappCloudApiPort {
  sendTextMessage(
    tenant: WhatsappTenantConfig,
    toPhone: string,
    text: string,
  ): Promise<void>;

  sendInteractiveOptions(
    tenant: WhatsappTenantConfig,
    toPhone: string,
    bodyText: string,
    options: InteractiveOptionButton[],
    footerText?: string | null,
  ): Promise<ProfileMenuDelivery>;
}
