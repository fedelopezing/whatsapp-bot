import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { WhatsappInboundEventOrmEntity } from './whatsapp-inbound-event.orm-entity';

@Entity('whatsapp_outbound_effects')
@Index(
  'UQ_wa_outbound_effect',
  ['inboundEventId', 'purpose', 'channel', 'recipient'],
  { unique: true },
)
@Index('IDX_wa_outbound_ready', ['status', 'nextAttemptAt'])
export class WhatsappOutboundEffectOrmEntity {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'whatsapp_outbound_effects_pkey',
  })
  id: string;

  @Column({ name: 'inbound_event_id', type: 'uuid' })
  inboundEventId: string;

  @ManyToOne(() => WhatsappInboundEventOrmEntity, { nullable: false })
  @JoinColumn({
    name: 'inbound_event_id',
    foreignKeyConstraintName: 'FK_wa_outbound_event',
  })
  inboundEvent?: WhatsappInboundEventOrmEntity;

  @Column({ type: 'varchar', length: 50 })
  purpose: string;

  @Column({ type: 'varchar', length: 30 })
  channel: string;

  @Column({ type: 'varchar', length: 320 })
  recipient: string;

  @Column({ type: 'jsonb' })
  payload: Record<string, unknown>;

  @Column({ type: 'text', default: 'pending' })
  status: string;

  @Column({ type: 'int', default: 0 })
  attempts: number;

  @Column({
    name: 'next_attempt_at',
    type: 'timestamptz',
    default: () => 'now()',
  })
  nextAttemptAt: Date;

  @Column({ name: 'provider_reference', type: 'text', nullable: true })
  providerReference: string | null;
}
