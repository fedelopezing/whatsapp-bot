import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class TenantAiProfileDto {
  @ApiProperty({ example: 'ventas' })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ example: 'Atención Comercial' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Máximo 20 caracteres (límite de botones de WhatsApp)',
    example: '💬 Hacer pedido',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  buttonTitle: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiProperty({ type: [String], example: ['ventas', 'cotizar'] })
  @IsArray()
  @IsString({ each: true })
  explicitKeywords: string[];

  @ApiProperty({ type: [String], example: ['precio', 'catalogo', 'envio'] })
  @IsArray()
  @IsString({ each: true })
  domainKeywords: string[];

  @ApiPropertyOptional({
    type: [String],
    example: ['Hola, quisiera cotizar:', 'Nombre:', 'Correo:'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preFilledFormPatterns?: string[];

  @ApiProperty({
    example: '¡Hola! Contanos qué producto o servicio estás buscando.',
  })
  @IsString()
  @IsNotEmpty()
  initialGreeting: string;

  @ApiProperty({
    example:
      'Sos el asistente virtual de Mi Negocio. Respondé dudas y al completar datos agregá [HANDOFF_READY].',
  })
  @IsString()
  @IsNotEmpty()
  systemPrompt: string;
}

export class CreateTenantDto {
  @ApiProperty({ example: 'clinica-asuncion' })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty({ example: 'Clínica Asunción' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'ID del número en Meta WhatsApp Cloud API',
    example: '1059283749283',
  })
  @IsString()
  @IsNotEmpty()
  phoneNumberId: string;

  @ApiProperty({ example: '595981000000' })
  @IsString()
  @IsNotEmpty()
  displayPhoneNumber: string;

  @ApiPropertyOptional({
    description: 'Token específico del cliente (si difiere del global)',
    example: 'EAAG_SYNTHETIC_TOKEN',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  whatsappAccessToken?: string | null;

  @ApiPropertyOptional({
    description: 'API key OpenRouter específica del cliente (opcional)',
    example: 'sk-or-v1-synthetic',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  aiApiKey?: string | null;

  @ApiPropertyOptional({ example: 'openrouter/free' })
  @IsOptional()
  @IsString()
  aiModel?: string;

  @ApiPropertyOptional({ example: 24 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(168)
  handoffTtlHours?: number;

  @ApiPropertyOptional({ type: [String], example: ['contacto@ejemplo.com'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  notificationEmails?: string[];

  @ApiPropertyOptional({ example: '595981999888', nullable: true })
  @IsOptional()
  @IsString()
  notificationWhatsapp?: string | null;

  @ApiPropertyOptional({
    example: '¡Hola! Bienvenido a nuestro canal de atención.',
  })
  @IsOptional()
  @IsString()
  welcomeBody?: string;

  @ApiPropertyOptional({ example: 'Elegí una opción', nullable: true })
  @IsOptional()
  @IsString()
  welcomeFooter?: string | null;

  @ApiProperty({ type: [TenantAiProfileDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => TenantAiProfileDto)
  profiles: TenantAiProfileDto[];

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
