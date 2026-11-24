import {
  NewInboundEventRecord,
  WhatsappInboundEvent,
} from '../models/whatsapp-inbound.model';

export const WHATSAPP_INBOUND_EVENT_REPOSITORY = Symbol(
  'WHATSAPP_INBOUND_EVENT_REPOSITORY',
);

export interface WhatsappInboundEventRepositoryPort {
  insertBatchIgnoreDuplicates(events: NewInboundEventRecord[]): Promise<void>;
  claimNextReadyEvent(
    now: Date,
    leaseDurationMs: number,
  ): Promise<WhatsappInboundEvent | null>;
  markCompleted(eventId: string): Promise<void>;
  releaseForRetry(eventId: string, nextAttemptAt: Date): Promise<void>;
  markFailed(eventId: string): Promise<void>;
}
