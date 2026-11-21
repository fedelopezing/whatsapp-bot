import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { WhatsappTenant } from '../../tenants/entities/whatsapp-tenant.entity';

export enum WhatsappSessionStatus {
  ACTIVE_BOT = 'ACTIVE_BOT',
  AWAITING_PROFILE = 'AWAITING_PROFILE',
  HUMAN_HANDOFF = 'HUMAN_HANDOFF',
}

export interface WhatsappChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

@Entity('whatsapp_sessions')
@Index('UQ_whatsapp_session_tenant_phone', ['tenantId', 'phoneNumber'], {
  unique: true,
})
export class WhatsappSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ type: 'uuid' })
  tenantId: string;

  @ManyToOne(() => WhatsappTenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenantId' })
  tenant?: WhatsappTenant;

  @Column({ type: 'varchar', length: 30 })
  phoneNumber: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  contactName: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  activeProfileId: string | null;

  @Column({
    type: 'varchar',
    length: 30,
    default: WhatsappSessionStatus.ACTIVE_BOT,
  })
  status: WhatsappSessionStatus;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  messages: WhatsappChatMessage[];

  @Column({ type: 'text', nullable: true })
  leadSummary: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  handoffAt: Date | null;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  lastInteractionAt: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
