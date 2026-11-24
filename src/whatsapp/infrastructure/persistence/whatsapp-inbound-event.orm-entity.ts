import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { WhatsappInboundPayload } from '../../domain/models/whatsapp-inbound.model';

@Entity('whatsapp_inbound_events')
@Index('UQ_wa_inbound_tenant_message', ['tenantId', 'providerMessageId'], {
  unique: true,
})
@Index('IDX_wa_inbound_ready', ['status', 'receivedAt', 'id'])
@Index('IDX_wa_inbound_session', [
  'tenantId',
  'phoneNumber',
  'receivedAt',
  'id',
])
export class WhatsappInboundEventOrmEntity {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'whatsapp_inbound_events_pkey',
  })
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @Column({ name: 'provider_message_id', type: 'varchar', length: 255 })
  providerMessageId: string;

  @Column({ name: 'phone_number', type: 'varchar', length: 30 })
  phoneNumber: string;

  @Column({ type: 'jsonb' })
  payload: WhatsappInboundPayload;

  @Column({ type: 'text', default: 'pending' })
  status: string;

  @Column({ type: 'int', default: 0 })
  attempts: number;

  @Column({
    name: 'received_at',
    type: 'timestamptz',
    default: () => 'clock_timestamp()',
  })
  receivedAt: Date;

  @Column({ name: 'lease_expires_at', type: 'timestamptz', nullable: true })
  leaseExpiresAt: Date | null;
}
