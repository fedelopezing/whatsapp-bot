import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { WhatsappTenant } from '../../tenants/entities/whatsapp-tenant.entity';

export interface InteractiveOptionButton {
  id: string;
  title: string;
}

@Injectable()
export class WhatsappCloudApiService {
  private readonly logger = new Logger(WhatsappCloudApiService.name);

  constructor(private readonly configService: ConfigService) {}

  async sendTextMessage(
    tenant: WhatsappTenant,
    toPhone: string,
    text: string,
  ): Promise<void> {
    const credentials = this.resolveCredentials(tenant);
    const to = this.normalizePhone(toPhone);

    if (!credentials) {
      this.logger.warn(
        `Cloud API credentials missing for tenant "${tenant.slug}". Simulated send to ${to}: ${text}`,
      );
      return;
    }

    await this.postMessage(credentials, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'text',
      text: {
        preview_url: false,
        body: text,
      },
    });
  }

  async sendInteractiveOptions(
    tenant: WhatsappTenant,
    toPhone: string,
    bodyText: string,
    options: InteractiveOptionButton[],
    footerText?: string | null,
  ): Promise<void> {
    const to = this.normalizePhone(toPhone);
    const fallbackText =
      `${bodyText}\n\n` +
      options.map((opt, idx) => `${idx + 1}. ${opt.title}`).join('\n');

    const credentials = this.resolveCredentials(tenant);
    if (!credentials) {
      this.logger.warn(
        `Cloud API credentials missing for tenant "${tenant.slug}". Simulated interactive send to ${to}:\n${fallbackText}`,
      );
      return;
    }

    const interactivePayload =
      options.length <= 3
        ? {
            type: 'button',
            body: { text: bodyText },
            ...(footerText ? { footer: { text: footerText } } : {}),
            action: {
              buttons: options.map((opt) => ({
                type: 'reply',
                reply: {
                  id: opt.id,
                  title: opt.title.slice(0, 20),
                },
              })),
            },
          }
        : {
            type: 'list',
            body: { text: bodyText },
            ...(footerText ? { footer: { text: footerText } } : {}),
            action: {
              button: 'Ver opciones',
              sections: [
                {
                  title: 'Servicios disponibles',
                  rows: options.slice(0, 10).map((opt) => ({
                    id: opt.id,
                    title: opt.title.slice(0, 24),
                  })),
                },
              ],
            },
          };

    try {
      await this.postMessage(credentials, {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'interactive',
        interactive: interactivePayload,
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.warn(
        `Interactive message failed for tenant "${tenant.slug}", falling back to text: ${msg}`,
      );
      await this.sendTextMessage(tenant, to, fallbackText);
    }
  }

  private resolveCredentials(tenant: WhatsappTenant): {
    accessToken: string;
    phoneNumberId: string;
    apiVersion: string;
  } | null {
    const accessToken =
      tenant.whatsappAccessToken?.trim() ||
      this.configService.get<string>('WHATSAPP_ACCESS_TOKEN')?.trim() ||
      '';
    const phoneNumberId =
      tenant.phoneNumberId?.trim() ||
      this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID')?.trim() ||
      '';
    const apiVersion =
      this.configService.get<string>('WHATSAPP_API_VERSION')?.trim() ||
      'v21.0';

    if (
      !accessToken ||
      !phoneNumberId ||
      accessToken.startsWith('your_') ||
      phoneNumberId.startsWith('your_') ||
      phoneNumberId === 'DEFAULT_PHONE_NUMBER_ID'
    ) {
      return null;
    }

    return { accessToken, phoneNumberId, apiVersion };
  }

  private async postMessage(
    credentials: {
      accessToken: string;
      phoneNumberId: string;
      apiVersion: string;
    },
    payload: Record<string, unknown>,
  ): Promise<void> {
    const url = `https://graph.facebook.com/${credentials.apiVersion}/${credentials.phoneNumberId}/messages`;

    try {
      await axios.post(url, payload, {
        headers: {
          Authorization: `Bearer ${credentials.accessToken}`,
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.error(`WhatsApp Cloud API request failed: ${msg}`);
      throw new ServiceUnavailableException(
        `WhatsApp Cloud API failed: ${msg}`,
      );
    }
  }

  private normalizePhone(phone: string): string {
    return (phone || '').replace(/[^0-9]/g, '');
  }
}
