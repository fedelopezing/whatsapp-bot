import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Tenant } from '../../../domain/models/tenant.model';
import { TenantAiProfileDto } from './create-tenant.dto';

/**
 * Public admin response DTO for Tenant. Never exposes `whatsappAccessToken` or `aiApiKey`.
 */
export class TenantResponseDto {
  @ApiProperty({ example: '00000000-0000-4000-8000-000000000001' })
  id: string;

  @ApiProperty({ example: 'clinica-asuncion' })
  slug: string;

  @ApiProperty({ example: 'Clínica Asunción' })
  name: string;

  @ApiProperty({ example: '1059283749283' })
  phoneNumberId: string;

  @ApiProperty({ example: '595981000000' })
  displayPhoneNumber: string;

  @ApiProperty({ example: false })
  hasWhatsappAccessToken: boolean;

  @ApiProperty({ example: false })
  hasAiApiKey: boolean;

  @ApiProperty({ example: 'openrouter/free' })
  aiModel: string;

  @ApiProperty({ example: 24 })
  handoffTtlHours: number;

  @ApiProperty({ type: [String], example: ['contacto@ejemplo.com'] })
  notificationEmails: string[];

  @ApiPropertyOptional({ example: '595981999888', nullable: true })
  notificationWhatsapp: string | null;

  @ApiProperty({ example: '¡Hola! Bienvenido a nuestro canal de atención.' })
  welcomeBody: string;

  @ApiPropertyOptional({ example: 'Elegí una opción', nullable: true })
  welcomeFooter: string | null;

  @ApiProperty({ type: [TenantAiProfileDto] })
  profiles: TenantAiProfileDto[];

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: '2026-11-23T10:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-11-23T10:00:00.000Z' })
  updatedAt: Date;

  static fromDomain(tenant: Tenant): TenantResponseDto {
    return {
      id: tenant.id,
      slug: tenant.slug,
      name: tenant.name,
      phoneNumberId: tenant.phoneNumberId,
      displayPhoneNumber: tenant.displayPhoneNumber,
      hasWhatsappAccessToken: Boolean(tenant.whatsappAccessToken?.trim()),
      hasAiApiKey: Boolean(tenant.aiApiKey?.trim()),
      aiModel: tenant.aiModel,
      handoffTtlHours: tenant.handoffTtlHours,
      notificationEmails: [...tenant.notificationEmails],
      notificationWhatsapp: tenant.notificationWhatsapp,
      welcomeBody: tenant.welcomeBody,
      welcomeFooter: tenant.welcomeFooter,
      profiles: [...tenant.profiles],
      isActive: tenant.isActive,
      createdAt: tenant.createdAt,
      updatedAt: tenant.updatedAt,
    };
  }
}
