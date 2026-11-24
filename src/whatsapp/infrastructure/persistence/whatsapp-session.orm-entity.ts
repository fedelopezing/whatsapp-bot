import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  VersionColumn,
} from 'typeorm';
import {
  WhatsappChatMessage,
  WhatsappProfileContext,
  WhatsappSessionStatus,
} from '../../domain/models/whatsapp-session.model';

@Entity('whatsapp_sessions')
@Index('UQ_whatsapp_session_tenant_phone', ['tenantId', 'phoneNumber'], {
  unique: true,
})
export class WhatsappSessionOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ type: 'uuid' })
  tenantId: string;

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

  @Column({ type: 'text', nullable: true })
  handoffReason?: string | null;

  @Column({ type: 'jsonb', nullable: true })
  profileContext?: WhatsappProfileContext | null;

  @VersionColumn({ default: 1 })
  version?: number;

  @Column({ type: 'timestamptz', nullable: true })
  handoffAt: Date | null;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  lastInteractionAt: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
