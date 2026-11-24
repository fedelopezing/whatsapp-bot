import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Test } from '@nestjs/testing';
import { AdminApiKeyGuard } from '../common/guards/admin-api-key.guard';
import { TenantsService } from '../tenants/application/tenants.service';
import { TenantsController } from '../tenants/infrastructure/http/tenants.controller';
import { WhatsappBotService } from '../whatsapp/application/whatsapp-bot.service';
import { WhatsappInboundService } from '../whatsapp/application/whatsapp-inbound.service';
import { WhatsappAdminController } from '../whatsapp/infrastructure/http/whatsapp-admin.controller';
import { WhatsappWebhookController } from '../whatsapp/infrastructure/http/whatsapp-webhook.controller';

describe('OpenAPI / Swagger contract (CONSTITUTION.md §15)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [
        TenantsController,
        WhatsappAdminController,
        WhatsappWebhookController,
      ],
      providers: [
        { provide: TenantsService, useValue: {} },
        { provide: WhatsappBotService, useValue: {} },
        { provide: WhatsappInboundService, useValue: {} },
        { provide: ConfigService, useValue: { get: jest.fn() } },
        AdminApiKeyGuard,
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('documents every HTTP endpoint with security, parameters, responses, and no leaked secrets', () => {
    const config = new DocumentBuilder()
      .setTitle('Puntocode WhatsApp AI Bot Engine')
      .setVersion('1.0')
      .addApiKey(
        { type: 'apiKey', name: 'x-api-key', in: 'header' },
        'x-api-key',
      )
      .build();

    const document = SwaggerModule.createDocument(app, config);

    expect(document.paths['/api/v1/admin/tenants']).toBeDefined();
    expect(document.paths['/api/v1/admin/tenants']?.get?.security).toEqual([
      { 'x-api-key': [] },
    ]);
    expect(
      document.paths['/api/v1/admin/tenants']?.post?.responses,
    ).toHaveProperty('201');
    expect(
      document.paths['/api/v1/admin/tenants']?.post?.responses,
    ).toHaveProperty('409');

    expect(
      document.paths['/api/v1/admin/tenants/{id}']?.get?.responses,
    ).toHaveProperty('404');
    expect(document.paths['/api/v1/admin/sessions']?.get?.security).toEqual([
      { 'x-api-key': [] },
    ]);
    expect(
      document.paths['/api/v1/admin/sessions/{sessionId}/reset']?.post
        ?.responses,
    ).toHaveProperty('404');

    const webhookGet = document.paths['/api/v1/whatsapp/webhook']?.get;
    expect(
      webhookGet?.parameters?.map((p) => ('name' in p ? p.name : '')),
    ).toEqual(
      expect.arrayContaining(['hub.mode', 'hub.verify_token', 'hub.challenge']),
    );
    expect(webhookGet?.responses).toHaveProperty('200');
    expect(webhookGet?.responses).toHaveProperty('403');

    const webhookPost = document.paths['/api/v1/whatsapp/webhook']?.post;
    expect(
      webhookPost?.parameters?.map((p) => ('name' in p ? p.name : '')),
    ).toContain('X-Hub-Signature-256');
    expect(webhookPost?.requestBody).toBeDefined();
    expect(webhookPost?.responses).toHaveProperty('200');
    expect(webhookPost?.responses).toHaveProperty('400');
    expect(webhookPost?.responses).toHaveProperty('403');
    expect(webhookPost?.responses).toHaveProperty('503');

    const tenantResponseSchema = document.components?.schemas?.[
      'TenantResponseDto'
    ] as { properties?: Record<string, unknown> } | undefined;
    expect(tenantResponseSchema).toBeDefined();
    expect(tenantResponseSchema?.properties).not.toHaveProperty(
      'whatsappAccessToken',
    );
    expect(tenantResponseSchema?.properties).not.toHaveProperty('aiApiKey');
    expect(tenantResponseSchema?.properties).toHaveProperty(
      'hasWhatsappAccessToken',
    );
    expect(tenantResponseSchema?.properties).toHaveProperty('hasAiApiKey');
  });
});
