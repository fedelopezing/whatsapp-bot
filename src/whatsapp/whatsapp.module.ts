import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TenantsModule } from '../tenants/tenants.module';
import { WhatsappSession } from './entities/whatsapp-session.entity';
import { WhatsappAiService } from './services/whatsapp-ai.service';
import { WhatsappBotService } from './services/whatsapp-bot.service';
import { WhatsappCloudApiService } from './services/whatsapp-cloud-api.service';
import { WhatsappNotificationService } from './services/whatsapp-notification.service';
import { WhatsappRouterService } from './services/whatsapp-router.service';
import { WhatsappAdminController } from './whatsapp-admin.controller';
import { WhatsappWebhookController } from './whatsapp-webhook.controller';

@Module({
  imports: [TypeOrmModule.forFeature([WhatsappSession]), TenantsModule],
  controllers: [WhatsappWebhookController, WhatsappAdminController],
  providers: [
    WhatsappRouterService,
    WhatsappAiService,
    WhatsappCloudApiService,
    WhatsappNotificationService,
    WhatsappBotService,
  ],
  exports: [WhatsappBotService],
})
export class WhatsappModule {}
