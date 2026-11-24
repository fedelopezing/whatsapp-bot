import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import {
  cleanEnvValue,
  parseCommaSeparatedList,
} from '../../../common/utils/env.util';
import { escapeHtml, normalizePhone } from '../../../common/utils/text.util';
import { WhatsappSession } from '../../domain/models/whatsapp-session.model';
import { WhatsappTenantConfig } from '../../domain/models/whatsapp-tenant-config.model';
import {
  WHATSAPP_CLOUD_API_PORT,
  WhatsappCloudApiPort,
} from '../../domain/ports/cloud-api.port';
import {
  ChannelDeliveryResult,
  WhatsappNotificationPort,
} from '../../domain/ports/notification.port';
import { logProviderFailure } from './utils/provider-error.util';

@Injectable()
export class HandoffNotificationAdapter implements WhatsappNotificationPort {
  private readonly logger = new Logger(HandoffNotificationAdapter.name);
  private readonly resend: Resend | null;

  constructor(
    private readonly configService: ConfigService,
    @Inject(WHATSAPP_CLOUD_API_PORT)
    private readonly cloudApi: WhatsappCloudApiPort,
  ) {
    const resendKey = cleanEnvValue(
      this.configService.get<string>('RESEND_API_KEY'),
      ['re_your_'],
    );
    this.resend = resendKey ? new Resend(resendKey) : null;
  }

  async notifyHandoff(
    tenant: WhatsappTenantConfig,
    session: WhatsappSession,
    profileName: string,
    summary: string,
  ): Promise<void> {
    const recipients = this.resolveRecipients(tenant);
    for (const recipient of recipients) {
      await this.sendEmailAlert(
        tenant,
        recipient,
        session.contactName,
        session.phoneNumber,
        profileName,
        summary,
      );
    }

    const adminPhone = normalizePhone(
      tenant.notificationWhatsapp ||
        this.configService.get<string>('WHATSAPP_ADMIN_PHONE') ||
        '',
    );
    if (adminPhone && adminPhone !== session.phoneNumber) {
      await this.sendWhatsappAlert(tenant, adminPhone, summary);
    }
  }

  async sendEmailAlert(
    tenant: WhatsappTenantConfig,
    recipient: string,
    contactName: string | null,
    phoneNumber: string,
    profileName: string,
    summary: string,
  ): Promise<ChannelDeliveryResult> {
    if (!this.resend) {
      return { status: 'sent', providerReference: 'simulated-resend-disabled' };
    }

    const from =
      cleanEnvValue(this.configService.get<string>('EMAIL_FROM')) ||
      'Puntocode <noreply@send.puntocode.com.py>';
    const safeName = escapeHtml(contactName || 'Cliente WhatsApp');
    const safeProfile = escapeHtml(profileName);
    const safeSummary = escapeHtml(summary).replace(/\n/g, '<br/>');
    const waLink = `https://wa.me/${phoneNumber}`;

    try {
      const response = await this.resend.emails.send({
        from,
        to: [recipient],
        subject: `[Lead WhatsApp · ${safeProfile}] ${safeName} (+${phoneNumber})`,
        text: summary,
        html:
          `<div style="font-family:sans-serif;max-width:600px;padding:16px;">` +
          `<h2>Nuevo Lead WhatsApp (${safeProfile})</h2>` +
          `<p>${safeSummary}</p>` +
          `<p><a href="${waLink}" style="display:inline-block;padding:10px 18px;background:#16a34a;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;">Abrir chat en WhatsApp</a></p>` +
          `</div>`,
      });
      const providerReference =
        typeof response === 'object' &&
        response !== null &&
        'data' in response &&
        typeof (response as { data?: { id?: string } }).data?.id === 'string'
          ? (response as { data: { id: string } }).data.id
          : undefined;
      return { status: 'sent', providerReference };
    } catch (error) {
      logProviderFailure(
        this.logger,
        'error',
        'Handoff email alert',
        tenant.slug,
        error,
      );
      return {
        status: this.isAmbiguousTimeout(error) ? 'uncertain' : 'failed',
      };
    }
  }

  async sendWhatsappAlert(
    tenant: WhatsappTenantConfig,
    recipient: string,
    summary: string,
  ): Promise<ChannelDeliveryResult> {
    const cleanRecipient = normalizePhone(recipient);
    if (!cleanRecipient) {
      return { status: 'failed' };
    }

    try {
      await this.cloudApi.sendTextMessage(tenant, cleanRecipient, summary);
      return { status: 'sent' };
    } catch (error) {
      logProviderFailure(
        this.logger,
        'warn',
        'WhatsApp admin alert',
        tenant.slug,
        error,
      );
      return {
        status: this.isAmbiguousTimeout(error) ? 'uncertain' : 'failed',
      };
    }
  }

  private resolveRecipients(tenant: WhatsappTenantConfig): string[] {
    if (tenant.notificationEmails?.length) {
      return tenant.notificationEmails.filter(Boolean);
    }

    return parseCommaSeparatedList(this.configService.get<string>('EMAIL_TO'));
  }

  private isAmbiguousTimeout(error: unknown): boolean {
    if (typeof error !== 'object' || error === null) {
      return false;
    }

    const code =
      'code' in error ? String((error as { code?: unknown }).code) : '';
    const message =
      error instanceof Error
        ? error.message.toLowerCase()
        : String(error).toLowerCase();

    return (
      code === 'ECONNABORTED' ||
      code === 'ETIMEDOUT' ||
      message.includes('timeout') ||
      message.includes('unconfirmed')
    );
  }
}
