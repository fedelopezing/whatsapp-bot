import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TenantsModule } from '../tenants/tenants.module';
import { WhatsappBotService } from './application/whatsapp-bot.service';
import { WhatsappInboxWorkerService } from './application/whatsapp-inbox-worker.service';
import { WhatsappInboundService } from './application/whatsapp-inbound.service';
import { WHATSAPP_AI_PROVIDER_PORT } from './domain/ports/ai-provider.port';
import { WHATSAPP_CLOUD_API_PORT } from './domain/ports/cloud-api.port';
import { WHATSAPP_INBOUND_EVENT_REPOSITORY } from './domain/ports/inbound-event-repository.port';
import { WHATSAPP_NOTIFICATION_PORT } from './domain/ports/notification.port';
import { WHATSAPP_OUTBOUND_EFFECT_REPOSITORY } from './domain/ports/outbound-effect-repository.port';
import { WHATSAPP_SESSION_REPOSITORY } from './domain/ports/session-repository.port';
import { WHATSAPP_TENANT_LOOKUP_PORT } from './domain/ports/tenant-lookup.port';
import { WhatsappAdminController } from './infrastructure/http/whatsapp-admin.controller';
import { WhatsappWebhookController } from './infrastructure/http/whatsapp-webhook.controller';
import { TypeOrmWhatsappInboundEventRepository } from './infrastructure/persistence/typeorm-whatsapp-inbound-event.repository';
import { TypeOrmWhatsappOutboundEffectRepository } from './infrastructure/persistence/typeorm-whatsapp-outbound-effect.repository';
import { TypeOrmWhatsappSessionRepository } from './infrastructure/persistence/typeorm-whatsapp-session.repository';
import { WhatsappInboundEventOrmEntity } from './infrastructure/persistence/whatsapp-inbound-event.orm-entity';
import { WhatsappOutboundEffectOrmEntity } from './infrastructure/persistence/whatsapp-outbound-effect.orm-entity';
import { WhatsappSessionOrmEntity } from './infrastructure/persistence/whatsapp-session.orm-entity';
import { HandoffNotificationAdapter } from './infrastructure/providers/handoff-notification.adapter';
import { MetaCloudApiAdapter } from './infrastructure/providers/meta-cloud-api.adapter';
import { OpenRouterAiAdapter } from './infrastructure/providers/openrouter-ai.adapter';
import { TenantsLookupAdapter } from './infrastructure/providers/tenants-lookup.adapter';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      WhatsappSessionOrmEntity,
      WhatsappInboundEventOrmEntity,
      WhatsappOutboundEffectOrmEntity,
    ]),
    TenantsModule,
  ],
  controllers: [WhatsappWebhookController, WhatsappAdminController],
  providers: [
    {
      provide: WHATSAPP_TENANT_LOOKUP_PORT,
      useClass: TenantsLookupAdapter,
    },
    {
      provide: WHATSAPP_SESSION_REPOSITORY,
      useClass: TypeOrmWhatsappSessionRepository,
    },
    {
      provide: WHATSAPP_INBOUND_EVENT_REPOSITORY,
      useClass: TypeOrmWhatsappInboundEventRepository,
    },
    {
      provide: WHATSAPP_OUTBOUND_EFFECT_REPOSITORY,
      useClass: TypeOrmWhatsappOutboundEffectRepository,
    },
    {
      provide: WHATSAPP_CLOUD_API_PORT,
      useClass: MetaCloudApiAdapter,
    },
    {
      provide: WHATSAPP_AI_PROVIDER_PORT,
      useClass: OpenRouterAiAdapter,
    },
    {
      provide: WHATSAPP_NOTIFICATION_PORT,
      useClass: HandoffNotificationAdapter,
    },
    WhatsappInboundService,
    WhatsappBotService,
    WhatsappInboxWorkerService,
  ],
  exports: [WhatsappBotService, WhatsappInboxWorkerService],
})
export class WhatsappModule {}
