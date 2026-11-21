import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { WhatsappTenant } from '../../tenants/entities/whatsapp-tenant.entity';
import { WhatsappSession } from '../entities/whatsapp-session.entity';
import { WhatsappCloudApiService } from './whatsapp-cloud-api.service';

@Injectable()
export class WhatsappNotificationService {
  private readonly logger = new Logger(WhatsappNotificationService.name);
  private readonly resend: Resend | null;

  constructor(
    private readonly configService: ConfigService,
    private readonly cloudApiService: WhatsappCloudApiService,
  ) {
    const resendKey = this.configService.get<string>('RESEND_API_KEY')?.trim();
    const isValid = Boolean(resendKey) && !resendKey?.startsWith('re_your_');
    this.resend = isValid ? new Resend(resendKey) : null;
  }

  async notifyHandoff(
    tenant: WhatsappTenant,
    session: WhatsappSession,
    profileName: string,
    summary: string,
  ): Promise<void> {
    await this.sendEmailAlert(tenant, session, profileName, summary);
    await this.sendWhatsappAlert(tenant, session, summary);
  }

  private async sendEmailAlert(
    tenant: WhatsappTenant,
    session: WhatsappSession,
    profileName: string,
    summary: string,
  ): Promise<void> {
    if (!this.resend) {
      return;
    }

    const recipients = this.resolveRecipients(tenant);
    if (recipients.length === 0) {
      return;
    }

    const from =
      this.configService.get<string>('EMAIL_FROM')?.trim() ||
      'Puntocode <noreply@send.puntocode.com.py>';
    const safeName = this.escapeHtml(
      session.contactName || 'Cliente WhatsApp',
    );
    const safeProfile = this.escapeHtml(profileName);
    const safeSummary = this.escapeHtml(summary).replace(/\n/g, '<br/>');
    const waLink = `https://wa.me/${session.phoneNumber}`;

    try {
      await this.resend.emails.send({
        from,
        to: recipients,
        subject: `[Lead WhatsApp · ${safeProfile}] ${safeName} (+${session.phoneNumber})`,
        text: summary,
        html:
          `<div style="font-family:sans-serif;max-width:600px;padding:16px;">` +
          `<h2>Nuevo Lead WhatsApp (${safeProfile})</h2>` +
          `<p>${safeSummary}</p>` +
          `<p><a href="${waLink}" style="display:inline-block;padding:10px 18px;background:#16a34a;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;">Abrir chat en WhatsApp</a></p>` +
          `</div>`,
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.error(
        `Failed sending handoff email for tenant "${tenant.slug}": ${msg}`,
      );
    }
  }

  private async sendWhatsappAlert(
    tenant: WhatsappTenant,
    session: WhatsappSession,
    summary: string,
  ): Promise<void> {
    const adminPhone = (
      tenant.notificationWhatsapp ||
      this.configService.get<string>('WHATSAPP_ADMIN_PHONE') ||
      ''
    ).replace(/[^0-9]/g, '');

    if (!adminPhone || adminPhone === session.phoneNumber) {
      return;
    }

    try {
      await this.cloudApiService.sendTextMessage(tenant, adminPhone, summary);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.warn(
        `Failed sending WhatsApp admin alert for tenant "${tenant.slug}": ${msg}`,
      );
    }
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  private resolveRecipients(tenant: WhatsappTenant): string[] {
    if (tenant.notificationEmails?.length) {
      return tenant.notificationEmails.filter(Boolean);
    }

    const fallbackRaw = this.configService.get<string>('EMAIL_TO') || '';
    return fallbackRaw
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
}
