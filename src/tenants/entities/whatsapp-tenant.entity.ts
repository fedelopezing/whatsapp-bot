import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export interface TenantAiProfile {
  id: string;
  name: string;
  buttonTitle: string;
  isDefault?: boolean;
  explicitKeywords: string[];
  domainKeywords: string[];
  preFilledFormPatterns?: string[];
  initialGreeting: string;
  systemPrompt: string;
}

@Entity('whatsapp_tenants')
export class WhatsappTenant {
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
