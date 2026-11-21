import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { WhatsappWebhookPayload } from './interfaces/whatsapp-cloud-webhook.interface';
import { WhatsappBotService } from './services/whatsapp-bot.service';

@ApiTags('WhatsApp Webhook')
@Controller('whatsapp/webhook')
export class WhatsappWebhookController {
  constructor(
    private readonly botService: WhatsappBotService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verificación de Webhook de WhatsApp Cloud API' })
  verify(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
  ): string {
    const expectedToken =
      this.configService.get<string>('WHATSAPP_VERIFY_TOKEN')?.trim() || '';

    if (mode === 'subscribe' && expectedToken && token === expectedToken) {
      return challenge || '';
    }

    throw new ForbiddenException('Invalid webhook verification token');
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Recepción multi-tenant de mensajes de WhatsApp Cloud API',
  })
  async receive(
    @Body() payload: WhatsappWebhookPayload,
  ): Promise<{ received: boolean }> {
    await this.botService.handleIncomingWebhook(payload);
    return { received: true };
  }
}
