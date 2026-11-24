import { createMock, DeepMocked } from '@golevelup/ts-jest';
import { ForbiddenException, RawBodyRequest } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { Request } from 'express';
import { createHmac } from 'node:crypto';
import { WhatsappInboundService } from '../../application/whatsapp-inbound.service';
import { WhatsappWebhookController } from './whatsapp-webhook.controller';

describe('WhatsappWebhookController', () => {
  let controller: WhatsappWebhookController;
  let inboundService: DeepMocked<WhatsappInboundService>;
  let configService: { get: jest.Mock };

  beforeEach(async () => {
    inboundService = createMock<WhatsappInboundService>();
    configService = {
      get: jest.fn((key: string) => {
        if (key === 'WHATSAPP_VERIFY_TOKEN') return 'my-verify-token';
        if (key === 'WHATSAPP_APP_SECRET') return 'test-app-secret';
        return undefined;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [WhatsappWebhookController],
      providers: [
        { provide: WhatsappInboundService, useValue: inboundService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    controller = module.get<WhatsappWebhookController>(
      WhatsappWebhookController,
    );
  });

  it('should verify webhook challenge when token matches', async () => {
    const res = await controller.verify(
      'subscribe',
      'my-verify-token',
      'challenge-ok',
    );
    expect(res).toBe('challenge-ok');
  });

  it('should throw ForbiddenException when verify token mismatches', async () => {
    await expect(
      controller.verify('subscribe', 'wrong-token', 'challenge-ok'),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should admit a POST only after checking the signature on the raw bytes', async () => {
    inboundService.admit.mockResolvedValueOnce();
    const payload = { object: 'whatsapp_business_account', entry: [] };
    const rawBody = Buffer.from(JSON.stringify(payload, null, 2));
    const digest = createHmac('sha256', 'test-app-secret')
      .update(rawBody)
      .digest('hex');
    const request = createMock<RawBodyRequest<Request>>({
      rawBody,
      headers: { 'x-hub-signature-256': `sha256=${digest}` },
    });

    const res = await controller.receive(payload, request);
    expect(inboundService.admit).toHaveBeenCalledWith(payload);
    expect(res).toEqual({ received: true });
  });

  it('should reject an invalid signature before admitting a POST', async () => {
    const payload = { object: 'whatsapp_business_account', entry: [] };
    const request = createMock<RawBodyRequest<Request>>({
      rawBody: Buffer.from(JSON.stringify(payload)),
      headers: { 'x-hub-signature-256': `sha256=${'0'.repeat(64)}` },
    });
    await expect(controller.receive(payload, request)).rejects.toThrow(
      ForbiddenException,
    );
    expect(inboundService.admit).not.toHaveBeenCalled();
  });
});
