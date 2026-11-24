import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { cleanEnvValue } from '../../../common/utils/env.util';
import { normalizePhone } from '../../../common/utils/text.util';
import {
  CloudApiRejectedMessageError,
  CloudApiUnavailableError,
} from '../../domain/errors/whatsapp.errors';
import { WhatsappTenantConfig } from '../../domain/models/whatsapp-tenant-config.model';
import {
  InteractiveOptionButton,
  ProfileMenuDelivery,
  WhatsappCloudApiPort,
} from '../../domain/ports/cloud-api.port';

interface CloudApiCredentials {
  accessToken: string;
  phoneNumberId: string;
  apiVersion: string;
}

@Injectable()
export class MetaCloudApiAdapter implements WhatsappCloudApiPort {
  private readonly logger = new Logger(MetaCloudApiAdapter.name);

  constructor(private readonly configService: ConfigService) {}

  async sendTextMessage(
    tenant: WhatsappTenantConfig,
    toPhone: string,
    text: string,
  ): Promise<void> {
    const credentials = this.resolveCredentials(tenant);
    const to = normalizePhone(toPhone);

    if (!credentials) {
      this.logger.warn(
        `Cloud API credentials missing for tenant "${tenant.slug}". Simulated text send.`,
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
    tenant: WhatsappTenantConfig,
    toPhone: string,
    bodyText: string,
    options: InteractiveOptionButton[],
    footerText?: string | null,
  ): Promise<ProfileMenuDelivery> {
    const to = normalizePhone(toPhone);
    const fallbackText =
      `${bodyText}\n\n` +
      options.map((opt, idx) => `${idx + 1}. ${opt.title}`).join('\n');

    const credentials = this.resolveCredentials(tenant);
    if (!credentials) {
      this.logger.warn(
        `Cloud API credentials missing for tenant "${tenant.slug}". Simulated interactive send.`,
      );
      return 'interactive';
    }

    const interactivePayload = this.buildInteractivePayload(
      bodyText,
      options,
      footerText,
    );

    try {
      await this.postMessage(credentials, {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'interactive',
        interactive: interactivePayload,
      });
      return 'interactive';
    } catch (error) {
      if (!(error instanceof CloudApiRejectedMessageError)) {
        throw error;
      }
      this.logger.warn(
        `Interactive message rejected for tenant "${tenant.slug}", falling back to text`,
      );
      await this.sendTextMessage(tenant, to, fallbackText);
      return 'numeric';
    }
  }

  private buildInteractivePayload(
    bodyText: string,
    options: InteractiveOptionButton[],
    footerText?: string | null,
  ): Record<string, unknown> {
    if (options.length <= 3) {
      return {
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
      };
    }

    return {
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
  }

  private resolveCredentials(
    tenant: WhatsappTenantConfig,
  ): CloudApiCredentials | null {
    const accessToken =
      cleanEnvValue(tenant.whatsappAccessToken) ||
      cleanEnvValue(this.configService.get<string>('WHATSAPP_ACCESS_TOKEN')) ||
      '';
    const phoneNumberId =
      cleanEnvValue(tenant.phoneNumberId, [
        'your_',
        'DEFAULT_PHONE_NUMBER_ID',
      ]) ||
      cleanEnvValue(
        this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID'),
        ['your_', 'DEFAULT_PHONE_NUMBER_ID'],
      ) ||
      '';
    const apiVersion =
      cleanEnvValue(this.configService.get<string>('WHATSAPP_API_VERSION')) ||
      'v21.0';

    if (!accessToken || !phoneNumberId) {
      return null;
    }

    return { accessToken, phoneNumberId, apiVersion };
  }

  private async postMessage(
    credentials: CloudApiCredentials,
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
      const status = axios.isAxiosError(error)
        ? error.response?.status
        : undefined;
      this.logger.error(
        `WhatsApp Cloud API request failed (status: ${status ?? 'unconfirmed'})`,
      );
      if (status === 400 || status === 422) {
        throw new CloudApiRejectedMessageError();
      }
      if (status === undefined) {
        throw new CloudApiUnavailableError(
          'WhatsApp Cloud API request failed (unconfirmed timeout)',
        );
      }
      throw new CloudApiUnavailableError();
    }
  }
}
