import {
  NewOutboundEffectRecord,
  WhatsappOutboundEffect,
} from '../models/whatsapp-outbound-effect.model';

export const WHATSAPP_OUTBOUND_EFFECT_REPOSITORY = Symbol(
  'WHATSAPP_OUTBOUND_EFFECT_REPOSITORY',
);

export interface WhatsappOutboundEffectRepositoryPort {
  enqueueBatchIgnoreDuplicates(
    effects: NewOutboundEffectRecord[],
  ): Promise<void>;
  claimReadyEffects(
    now: Date,
    limit: number,
  ): Promise<WhatsappOutboundEffect[]>;
  markSent(effectId: string, providerReference: string | null): Promise<void>;
  markUncertain(effectId: string): Promise<void>;
  scheduleRetry(effectId: string, nextAttemptAt: Date): Promise<void>;
  markFailed(effectId: string): Promise<void>;
}
