import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import {
  buildDefaultPuntocodeRandomTenantSeed,
  DEFAULT_TENANT_SLUG,
  UNCONFIGURED_PHONE_NUMBER_ID,
} from '../domain/constants/default-puntocode-random.seed';
import {
  TenantConflictError,
  TenantNotFoundError,
} from '../domain/errors/tenant.errors';
import { Tenant } from '../domain/models/tenant.model';
import {
  TENANT_REPOSITORY,
  TenantRepositoryPort,
} from '../domain/ports/tenant-repository.port';
import { TenantsService } from './tenants.service';

describe('TenantsService', () => {
  let service: TenantsService;
  let tenantRepo: jest.Mocked<TenantRepositoryPort>;
  let configService: { get: jest.Mock };

  beforeEach(async () => {
    tenantRepo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      findBySlug: jest.fn(),
      findByPhoneNumberId: jest.fn(),
      findActiveByPhoneNumberId: jest.fn(),
      findDuplicate: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      updatePhoneNumberIfUnconfigured: jest.fn(),
      insertIfSlugMissing: jest.fn(),
    };

    configService = {
      get: jest.fn().mockReturnValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TenantsService,
        { provide: TENANT_REPOSITORY, useValue: tenantRepo },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<TenantsService>(TenantsService);
  });

  it('should seed default Puntocode + RANDOM tenant if not present', async () => {
    configService.get.mockImplementation((key: string) =>
      key === 'WHATSAPP_PHONE_NUMBER_ID' ? '11223344' : undefined,
    );
    const seed: Tenant = {
      ...buildDefaultPuntocodeRandomTenantSeed({ phoneNumberId: '11223344' }),
      id: 'seeded',
      createdAt: new Date(0),
      updatedAt: new Date(0),
    };
    tenantRepo.findBySlug.mockResolvedValueOnce(null);
    tenantRepo.insertIfSlugMissing.mockResolvedValueOnce({
      inserted: true,
      tenant: seed,
    });

    const seeded = await service.ensureDefaultTenantSeeded();

    expect(seeded?.slug).toBe(DEFAULT_TENANT_SLUG);
    expect(seeded?.profiles.map((profile) => profile.id)).toEqual([
      'puntocode',
      'random',
    ]);
    expect(tenantRepo.insertIfSlugMissing).toHaveBeenCalledWith(
      expect.objectContaining({ phoneNumberId: '11223344' }),
    );
  });

  it('should not create a placeholder tenant when the number is missing', async () => {
    tenantRepo.findBySlug.mockResolvedValueOnce(null);
    await expect(service.ensureDefaultTenantSeeded()).resolves.toBeNull();
    expect(tenantRepo.insertIfSlugMissing).not.toHaveBeenCalled();
  });

  it('should replace only the legacy placeholder number and preserve settings', async () => {
    configService.get.mockImplementation((key: string) =>
      key === 'WHATSAPP_PHONE_NUMBER_ID' ? '11223344' : undefined,
    );
    const legacy: Tenant = {
      ...buildDefaultPuntocodeRandomTenantSeed(),
      id: 'existing',
      welcomeBody: 'Personalizado',
      createdAt: new Date(0),
      updatedAt: new Date(0),
    };
    const updated = { ...legacy, phoneNumberId: '11223344' };
    tenantRepo.findBySlug.mockResolvedValueOnce(legacy);
    tenantRepo.updatePhoneNumberIfUnconfigured.mockResolvedValueOnce(updated);

    await expect(service.ensureDefaultTenantSeeded()).resolves.toEqual(updated);
    expect(tenantRepo.updatePhoneNumberIfUnconfigured).toHaveBeenCalledWith(
      legacy.id,
      UNCONFIGURED_PHONE_NUMBER_ID,
      '11223344',
    );
  });

  it('should resolve tenant by phoneNumberId', async () => {
    const tenant = {
      id: 't1',
      slug: 'cliente-a',
      phoneNumberId: '11223344',
    } as Tenant;
    tenantRepo.findActiveByPhoneNumberId.mockResolvedValueOnce(tenant);

    const resolved = await service.resolveTenantByPhoneNumberId('11223344');
    expect(resolved).toEqual(tenant);
    expect(tenantRepo.findActiveByPhoneNumberId).toHaveBeenCalledWith(
      '11223344',
    );
  });

  it('should not fall back to another tenant for an unknown number', async () => {
    tenantRepo.findActiveByPhoneNumberId.mockResolvedValueOnce(null);
    await expect(
      service.resolveTenantByPhoneNumberId('999'),
    ).resolves.toBeNull();
    await expect(
      service.resolveTenantByPhoneNumberId('DEFAULT_PHONE_NUMBER_ID'),
    ).resolves.toBeNull();
    expect(tenantRepo.findActiveByPhoneNumberId).toHaveBeenCalledTimes(1);
  });

  it('should throw TenantConflictError when creating duplicate slug or phoneNumberId', async () => {
    tenantRepo.findDuplicate.mockResolvedValueOnce({
      id: 'existing',
    } as Tenant);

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
    ).rejects.toThrow(TenantConflictError);
  });

  it('should throw TenantNotFoundError when finding missing tenant', async () => {
    tenantRepo.findById.mockResolvedValueOnce(null);
    await expect(service.findById('missing-id')).rejects.toThrow(
      TenantNotFoundError,
    );
  });
});
