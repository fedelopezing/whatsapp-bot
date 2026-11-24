import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { TenantAiProfile } from '../../domain/models/tenant.model';

@Entity('whatsapp_tenants')
export class WhatsappTenantOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 80 })
  slug: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 80 })
  phoneNumberId: string;

  @Column({ type: 'varchar', length: 30 })
  displayPhoneNumber: string;

  @Column({ type: 'text', nullable: true })
  whatsappAccessToken: string | null;

  @Column({ type: 'text', nullable: true })
  aiApiKey: string | null;

  @Column({ type: 'varchar', length: 120, default: 'openrouter/free' })
  aiModel: string;

  @Column({ type: 'int', default: 24 })
  handoffTtlHours: number;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  notificationEmails: string[];

  @Column({ type: 'varchar', length: 30, nullable: true })
  notificationWhatsapp: string | null;

  @Column({ type: 'text' })
  welcomeBody: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  welcomeFooter: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  profiles: TenantAiProfile[];

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
