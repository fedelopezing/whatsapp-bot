import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  RawBodyRequest,
  Req,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { WhatsappInboundService } from '../../application/whatsapp-inbound.service';
import {
  ApiReceiveWhatsappWebhook,
  ApiVerifyWhatsappWebhook,
} from './decorators/whatsapp-webhook-swagger.decorators';
import { WhatsappWebhookAckDto } from './dto/whatsapp-webhook.dto';
import { executeWhatsappHttp } from './utils/whatsapp-exception.util';
import {
  verifyMetaWebhookChallenge,
  verifyMetaWebhookSignature,
} from './utils/whatsapp-signature.util';

@ApiTags('WhatsApp Webhook')
@Controller('whatsapp/webhook')
export class WhatsappWebhookController {
  constructor(
    private readonly inboundService: WhatsappInboundService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiVerifyWhatsappWebhook()
  verify(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
  ): Promise<string> {
    return executeWhatsappHttp(async () =>
      verifyMetaWebhookChallenge(
        mode,
        token,
        challenge,
        this.configService.get<string>('WHATSAPP_VERIFY_TOKEN'),
      ),
    );
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiReceiveWhatsappWebhook()
  async receive(
    @Body() payload: unknown,
    @Req() request: RawBodyRequest<Request>,
  ): Promise<WhatsappWebhookAckDto> {
    return executeWhatsappHttp(async () => {
      verifyMetaWebhookSignature(
        request.rawBody,
        request.headers['x-hub-signature-256'],
        this.configService.get<string>('WHATSAPP_APP_SECRET'),
      );

      await this.inboundService.admit(payload);
      return { received: true };
    });
  }
}
