import { ConflictException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { AdminApiKeyGuard } from '../../../common/guards/admin-api-key.guard';
import { TenantsService } from '../../application/tenants.service';
import {
  TenantConflictError,
  TenantNotFoundError,
} from '../../domain/errors/tenant.errors';
import { Tenant } from '../../domain/models/tenant.model';
import { TenantsController } from './tenants.controller';

describe('TenantsController', () => {
  let controller: TenantsController;
  let tenantsService: jest.Mocked<TenantsService>;

  const sampleTenant: Tenant = {
    id: '00000000-0000-4000-8000-000000000001',
    slug: 'clinica-demo',
    name: 'Clínica Demo',
    phoneNumberId: '1059283749283',
    displayPhoneNumber: '595981000000',
    whatsappAccessToken: 'secret-wa-token',
    aiApiKey: 'secret-ai-key',
    aiModel: 'openrouter/free',
    handoffTtlHours: 24,
    notificationEmails: ['contacto@ejemplo.com'],
    notificationWhatsapp: null,
    welcomeBody: 'Hola',
    welcomeFooter: null,
    profiles: [],
    isActive: true,
    createdAt: new Date('2026-11-23T10:00:00.000Z'),
    updatedAt: new Date('2026-11-23T10:00:00.000Z'),
  };

  beforeEach(async () => {
    tenantsService = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    } as unknown as jest.Mocked<TenantsService>;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TenantsController],
      providers: [
        { provide: TenantsService, useValue: tenantsService },
        { provide: ConfigService, useValue: { get: jest.fn() } },
        AdminApiKeyGuard,
      ],
    }).compile();

    controller = module.get<TenantsController>(TenantsController);
  });

  it('should omit secret tokens from TenantResponseDto', async () => {
    tenantsService.findAll.mockResolvedValueOnce([sampleTenant]);

    const result = await controller.findAll();

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      id: sampleTenant.id,
      slug: sampleTenant.slug,
      hasWhatsappAccessToken: true,
      hasAiApiKey: true,
    });
    expect(result[0]).not.toHaveProperty('whatsappAccessToken');
    expect(result[0]).not.toHaveProperty('aiApiKey');
  });

  it('should translate TenantNotFoundError to NotFoundException', async () => {
    tenantsService.findById.mockRejectedValueOnce(
      new TenantNotFoundError('missing-id'),
    );

    await expect(controller.findOne('missing-id')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should translate TenantConflictError to ConflictException', async () => {
    tenantsService.create.mockRejectedValueOnce(
      new TenantConflictError('Duplicate slug'),
    );

    await expect(
      controller.create({
        slug: 'clinica-demo',
        name: 'Clínica Demo',
        phoneNumberId: '1059283749283',
        displayPhoneNumber: '595981000000',
        profiles: [],
      }),
    ).rejects.toThrow(ConflictException);
  });
});
