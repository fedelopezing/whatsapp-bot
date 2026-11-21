import { ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { createMock, DeepMocked } from '@golevelup/ts-jest';
import { WhatsappBotService } from './services/whatsapp-bot.service';
import { WhatsappWebhookController } from './whatsapp-webhook.controller';

describe('WhatsappWebhookController', () => {
  let controller: WhatsappWebhookController;
  let botService: DeepMocked<WhatsappBotService>;
  let configService: { get: jest.Mock };

  beforeEach(async () => {
    botService = createMock<WhatsappBotService>();
    configService = {
      get: jest.fn((key: string) => {
        if (key === 'WHATSAPP_VERIFY_TOKEN') return 'my-verify-token';
        return undefined;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [WhatsappWebhookController],
      providers: [
        { provide: WhatsappBotService, useValue: botService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    controller = module.get<WhatsappWebhookController>(
      WhatsappWebhookController,
    );
  });

  it('should verify webhook challenge when token matches', () => {
    const res = controller.verify('subscribe', 'my-verify-token', 'challenge-ok');
    expect(res).toBe('challenge-ok');
  });

  it('should throw ForbiddenException when verify token mismatches', () => {
    expect(() =>
      controller.verify('subscribe', 'wrong-token', 'challenge-ok'),
    ).toThrow(ForbiddenException);
  });

  it('should delegate POST payload to botService', async () => {
    botService.handleIncomingWebhook.mockResolvedValueOnce();
    const payload = { object: 'whatsapp_business_account', entry: [] };

    const res = await controller.receive(payload);
    expect(botService.handleIncomingWebhook).toHaveBeenCalledWith(payload);
    expect(res).toEqual({ received: true });
  });
});
