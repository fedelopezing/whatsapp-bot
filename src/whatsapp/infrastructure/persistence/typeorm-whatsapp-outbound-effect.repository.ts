import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import {
  NewOutboundEffectRecord,
  OutboundChannel,
  OutboundEffectStatus,
  WhatsappOutboundEffect,
} from '../../domain/models/whatsapp-outbound-effect.model';
import { WhatsappOutboundEffectRepositoryPort } from '../../domain/ports/outbound-effect-repository.port';
import { WhatsappOutboundEffectOrmEntity } from './whatsapp-outbound-effect.orm-entity';

interface ClaimedOutboundRow {
  id: string;
  inbound_event_id: string;
  purpose: string;
  channel: OutboundChannel;
  recipient: string;
  payload: Record<string, unknown>;
  status: OutboundEffectStatus;
  attempts: number;
  next_attempt_at: Date;
  provider_reference: string | null;
}

@Injectable()
export class TypeOrmWhatsappOutboundEffectRepository implements WhatsappOutboundEffectRepositoryPort {
  constructor(
    @InjectRepository(WhatsappOutboundEffectOrmEntity)
    private readonly repo: Repository<WhatsappOutboundEffectOrmEntity>,
  ) {}

  async enqueueBatchIgnoreDuplicates(
    effects: NewOutboundEffectRecord[],
  ): Promise<void> {
    if (effects.length === 0) {
      return;
    }

    await this.repo
      .createQueryBuilder()
      .insert()
      .values(
        effects as unknown as QueryDeepPartialEntity<WhatsappOutboundEffectOrmEntity>[],
      )
      .onConflict(
        '("inbound_event_id", "purpose", "channel", "recipient") DO NOTHING',
      )
      .execute();
  }

  async claimReadyEffects(
    now: Date,
    limit: number,
  ): Promise<WhatsappOutboundEffect[]> {
    return this.repo.manager.transaction(async (manager) => {
      const rows = (await manager.query(
        `
        SELECT id, inbound_event_id, purpose, channel, recipient,
               payload, status, attempts, next_attempt_at, provider_reference
        FROM whatsapp_outbound_effects
        WHERE status = 'pending' AND next_attempt_at <= $1
        ORDER BY next_attempt_at ASC, id ASC
        FOR UPDATE SKIP LOCKED
        LIMIT $2
        `,
        [now, limit],
      )) as ClaimedOutboundRow[];

      if (rows.length === 0) {
        return [];
      }

      const ids = rows.map((row) => row.id);
      await manager
        .createQueryBuilder()
        .update(WhatsappOutboundEffectOrmEntity)
        .set({ status: 'processing' })
        .whereInIds(ids)
        .execute();

      return rows.map((row) => ({
        id: row.id,
        inboundEventId: row.inbound_event_id,
        purpose: row.purpose,
        channel: row.channel,
        recipient: row.recipient,
        payload: row.payload,
        status: 'processing',
        attempts: row.attempts,
        nextAttemptAt: new Date(row.next_attempt_at),
        providerReference: row.provider_reference,
      }));
    });
  }

  async markSent(
    effectId: string,
    providerReference: string | null,
  ): Promise<void> {
    await this.repo.update(
      { id: effectId },
      { status: 'sent', providerReference },
    );
  }

  async markUncertain(effectId: string): Promise<void> {
    await this.repo.update({ id: effectId }, { status: 'uncertain' });
  }

  async scheduleRetry(effectId: string, nextAttemptAt: Date): Promise<void> {
    await this.repo
      .createQueryBuilder()
      .update(WhatsappOutboundEffectOrmEntity)
      .set({
        status: 'pending',
        nextAttemptAt,
        attempts: () => 'attempts + 1',
      })
      .where('id = :id', { id: effectId })
      .execute();
  }

  async markFailed(effectId: string): Promise<void> {
    await this.repo
      .createQueryBuilder()
      .update(WhatsappOutboundEffectOrmEntity)
      .set({
        status: 'failed',
        attempts: () => 'attempts + 1',
      })
      .where('id = :id', { id: effectId })
      .execute();
  }
}
