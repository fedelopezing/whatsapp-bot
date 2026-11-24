import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  WhatsappChatMessage,
  WhatsappProfileContext,
  WhatsappSession,
  WhatsappSessionStatus,
} from '../../../domain/models/whatsapp-session.model';

export class WhatsappChatMessageDto implements WhatsappChatMessage {
  @ApiProperty({ enum: ['user', 'assistant'], example: 'user' })
  role: 'user' | 'assistant';

  @ApiProperty({ example: 'Hola, quiero información' })
  content: string;

  @ApiProperty({ example: '2026-11-23T10:00:00.000Z' })
  timestamp: string;

  @ApiPropertyOptional({ example: 'puntocode' })
  profileId?: string;

  @ApiPropertyOptional({ example: '00000000-0000-4000-8000-000000000010' })
  contextId?: string;

  @ApiPropertyOptional({ example: false })
  numericProfileFallback?: boolean;
}

export class WhatsappProfileContextDto implements WhatsappProfileContext {
  @ApiProperty({ example: '00000000-0000-4000-8000-000000000010' })
  id: string;

  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'string' },
    example: { name: 'Ana', company: 'Estudio Sur' },
  })
  fields: Record<string, string>;
}

export class WhatsappSessionResponseDto {
  @ApiProperty({ example: '00000000-0000-4000-8000-000000000002' })
  id: string;

  @ApiProperty({ example: '00000000-0000-4000-8000-000000000001' })
  tenantId: string;

  @ApiProperty({ example: '595981000001' })
  phoneNumber: string;

  @ApiPropertyOptional({ example: 'Cliente Ejemplo', nullable: true })
  contactName: string | null;

  @ApiPropertyOptional({ example: 'puntocode', nullable: true })
  activeProfileId: string | null;

  @ApiProperty({
    enum: WhatsappSessionStatus,
    example: WhatsappSessionStatus.ACTIVE_BOT,
  })
  status: WhatsappSessionStatus;

  @ApiProperty({ type: [WhatsappChatMessageDto] })
  messages: WhatsappChatMessageDto[];

  @ApiPropertyOptional({ example: null, nullable: true })
  leadSummary: string | null;

  @ApiPropertyOptional({ type: WhatsappProfileContextDto, nullable: true })
  profileContext?: WhatsappProfileContextDto | null;

  @ApiPropertyOptional({ example: null, nullable: true })
  handoffAt: Date | null;

  @ApiProperty({ example: '2026-11-23T10:00:00.000Z' })
  lastInteractionAt: Date;

  @ApiProperty({ example: '2026-11-23T10:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-11-23T10:00:00.000Z' })
  updatedAt: Date;

  static fromDomain(session: WhatsappSession): WhatsappSessionResponseDto {
    return {
      id: session.id,
      tenantId: session.tenantId,
      phoneNumber: session.phoneNumber,
      contactName: session.contactName,
      activeProfileId: session.activeProfileId,
      status: session.status,
      messages: [...session.messages],
      leadSummary: session.leadSummary,
      profileContext: session.profileContext ?? null,
      handoffAt: session.handoffAt,
      lastInteractionAt: session.lastInteractionAt,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    };
  }
}
