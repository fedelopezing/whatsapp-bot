import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  InboundEventStatus,
  NewInboundEventRecord,
  WhatsappInboundEvent,
  WhatsappInboundPayload,
} from '../../domain/models/whatsapp-inbound.model';
import { WhatsappInboundEventRepositoryPort } from '../../domain/ports/inbound-event-repository.port';
import { WhatsappInboundEventOrmEntity } from './whatsapp-inbound-event.orm-entity';

interface ClaimedInboundRow {
  id: string;
  tenant_id: string;
  provider_message_id: string;
  phone_number: string;
  payload: WhatsappInboundPayload;
  status: InboundEventStatus;
  attempts: number;
  received_at: Date;
  lease_expires_at: Date | null;
}

@Injectable()
export class TypeOrmWhatsappInboundEventRepository implements WhatsappInboundEventRepositoryPort {
  constructor(
    @InjectRepository(WhatsappInboundEventOrmEntity)
    private readonly repo: Repository<WhatsappInboundEventOrmEntity>,
  ) {}

  async insertBatchIgnoreDuplicates(
    events: NewInboundEventRecord[],
  ): Promise<void> {
    await this.repo
      .createQueryBuilder()
      .insert()
      .values(events)
      .onConflict('("tenant_id", "provider_message_id") DO NOTHING')
      .execute();
  }

  async claimNextReadyEvent(
    now: Date,
    leaseDurationMs: number,
  ): Promise<WhatsappInboundEvent | null> {
    const leaseUntil = new Date(now.getTime() + leaseDurationMs);

    return this.repo.manager.transaction(async (manager) => {
      const rows = (await manager.query(
        `
        SELECT e.id, e.tenant_id, e.provider_message_id, e.phone_number,
               e.payload, e.status, e.attempts, e.received_at, e.lease_expires_at
        FROM whatsapp_inbound_events e
        WHERE (
          (e.status = 'pending' AND (e.lease_expires_at IS NULL OR e.lease_expires_at <= $1))
          OR (e.status = 'processing' AND e.lease_expires_at <= $1)
        )
        AND NOT EXISTS (
          SELECT 1
          FROM whatsapp_inbound_events active
          WHERE active.tenant_id = e.tenant_id
            AND active.phone_number = e.phone_number
            AND active.status = 'processing'
            AND active.lease_expires_at > $1
            AND active.id <> e.id
        )
        ORDER BY e.received_at ASC, e.id ASC
        FOR UPDATE SKIP LOCKED
        LIMIT 1
        `,
        [now],
      )) as ClaimedInboundRow[];

      const row = rows[0];
      if (!row) {
        return null;
      }

      await manager.update(
        WhatsappInboundEventOrmEntity,
        { id: row.id },
        {
          status: 'processing',
          leaseExpiresAt: leaseUntil,
        },
      );

      return {
        id: row.id,
        tenantId: row.tenant_id,
        providerMessageId: row.provider_message_id,
        phoneNumber: row.phone_number,
        payload: row.payload,
        status: 'processing',
        attempts: row.attempts,
        receivedAt: new Date(row.received_at),
        leaseExpiresAt: leaseUntil,
      };
    });
  }

  async markCompleted(eventId: string): Promise<void> {
    await this.repo.update(
      { id: eventId },
      { status: 'completed', leaseExpiresAt: null },
    );
  }

  async releaseForRetry(eventId: string, nextAttemptAt: Date): Promise<void> {
    await this.repo
      .createQueryBuilder()
      .update(WhatsappInboundEventOrmEntity)
      .set({
        status: 'pending',
        leaseExpiresAt: nextAttemptAt,
        attempts: () => 'attempts + 1',
      })
      .where('id = :id', { id: eventId })
      .execute();
  }

  async markFailed(eventId: string): Promise<void> {
    await this.repo
      .createQueryBuilder()
      .update(WhatsappInboundEventOrmEntity)
      .set({
        status: 'failed',
        leaseExpiresAt: null,
        attempts: () => 'attempts + 1',
      })
      .where('id = :id', { id: eventId })
      .execute();
  }
}
