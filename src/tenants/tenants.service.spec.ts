import { ConflictException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DEFAULT_TENANT_SLUG } from './constants/default-puntocode-random.seed';
import { WhatsappTenant } from './entities/whatsapp-tenant.entity';
import { TenantsService } from './tenants.service';

describe('TenantsService', () => {
  let service: TenantsService;
  let tenantRepo: jest.Mocked<Repository<WhatsappTenant>>;
  let configService: { get: jest.Mock };

  beforeEach(async () => {
    tenantRepo = {
      findOne: jest.fn(),
      find: jest.fn(),
      create: jest.fn((data) => data as WhatsappTenant),
      save: jest.fn(async (data) => data as WhatsappTenant),
    } as unknown as jest.Mocked<Repository<WhatsappTenant>>;

    configService = {
      get: jest.fn().mockReturnValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TenantsService,
        { provide: getRepositoryToken(WhatsappTenant), useValue: tenantRepo },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<TenantsService>(TenantsService);
  });

  it('should seed default Puntocode + RANDOM tenant if not present', async () => {
    tenantRepo.findOne.mockResolvedValueOnce(null);

    const seeded = await service.ensureDefaultTenantSeeded();

    expect(seeded.slug).toBe(DEFAULT_TENANT_SLUG);
    expect(seeded.profiles).toHaveLength(2);
    expect(tenantRepo.save).toHaveBeenCalled();
  });

  it('should resolve tenant by phoneNumberId', async () => {
    const tenant = {
      id: 't1',
      slug: 'cliente-a',
      phoneNumberId: '11223344',
    } as WhatsappTenant;
    tenantRepo.findOne.mockResolvedValueOnce(tenant);

    const resolved = await service.resolveTenantByPhoneNumberId('11223344');
    expect(resolved).toEqual(tenant);
  });

  it('should throw ConflictException when creating duplicate slug or phoneNumberId', async () => {
    tenantRepo.findOne.mockResolvedValueOnce({ id: 'existing' } as WhatsappTenant);

    await expect(
      service.create({
        slug: 'dup',
        name: 'Dup',
        phoneNumberId: '123',
        displayPhoneNumber: '595981000000',
        profiles: [
          {
            id: 'main',
            name: 'Main',
            buttonTitle: 'Main',
            explicitKeywords: [],
            domainKeywords: [],
            initialGreeting: 'Hola',
            systemPrompt: 'Sos asistente.',
          },
        ],
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('should throw NotFoundException when finding missing tenant', async () => {
    tenantRepo.findOne.mockResolvedValueOnce(null);
    await expect(service.findById('missing-id')).rejects.toThrow(
      NotFoundException,
    );
  });
});
