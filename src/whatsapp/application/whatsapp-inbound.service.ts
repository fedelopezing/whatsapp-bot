import { Inject, Injectable, Logger } from '@nestjs/common';
import { InboundStorageUnavailableError } from '../domain/errors/whatsapp.errors';
import { NewInboundEventRecord } from '../domain/models/whatsapp-inbound.model';
import {
  WHATSAPP_INBOUND_EVENT_REPOSITORY,
  WhatsappInboundEventRepositoryPort,
} from '../domain/ports/inbound-event-repository.port';
import {
  WHATSAPP_TENANT_LOOKUP_PORT,
  WhatsappTenantLookupPort,
} from '../domain/ports/tenant-lookup.port';
import { extractInboundMessages } from '../domain/services/whatsapp-webhook-payload.domain';

@Injectable()
export class WhatsappInboundService {
  private readonly logger = new Logger(WhatsappInboundService.name);

  constructor(
    @Inject(WHATSAPP_INBOUND_EVENT_REPOSITORY)
    private readonly inboundRepository: WhatsappInboundEventRepositoryPort,
    @Inject(WHATSAPP_TENANT_LOOKUP_PORT)
    private readonly tenantLookup: WhatsappTenantLookupPort,
  ) {}

  async admit(payload: unknown): Promise<void> {
    const messages = extractInboundMessages(payload);
    const tenantIds = new Map<string, string | null>();
    const events: NewInboundEventRecord[] = [];

    try {
      for (const { phoneNumberId, ...event } of messages) {
        if (!tenantIds.has(phoneNumberId)) {
          const tenant =
            await this.tenantLookup.resolveActiveByPhoneNumberId(phoneNumberId);
          tenantIds.set(phoneNumberId, tenant?.id ?? null);
          if (!tenant) {
            this.logger.warn(
              'Ignored inbound event for an unregistered WhatsApp number',
            );
          }
        }

        const tenantId = tenantIds.get(phoneNumberId);
        if (tenantId) {
          events.push({ ...event, tenantId });
        }
      }

      if (events.length) {
        await this.inboundRepository.insertBatchIgnoreDuplicates(events);
      }
    } catch {
      this.logger.error('Unable to persist the WhatsApp inbound batch');
      throw new InboundStorageUnavailableError();
    }
  }
}
