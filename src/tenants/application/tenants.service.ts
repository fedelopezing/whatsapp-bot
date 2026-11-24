import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  cleanEnvValue,
  parseCommaSeparatedList,
} from '../../common/utils/env.util';
import {
  buildDefaultPuntocodeRandomTenantSeed,
  DEFAULT_TENANT_SLUG,
  UNCONFIGURED_PHONE_NUMBER_ID,
} from '../domain/constants/default-puntocode-random.seed';
import {
  TenantConflictError,
  TenantNotFoundError,
} from '../domain/errors/tenant.errors';
import {
  CreateTenantInput,
  Tenant,
  UpdateTenantInput,
} from '../domain/models/tenant.model';
import {
  TENANT_REPOSITORY,
  TenantRepositoryPort,
} from '../domain/ports/tenant-repository.port';

@Injectable()
export class TenantsService implements OnApplicationBootstrap {
  private readonly logger = new Logger(TenantsService.name);

  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepo: TenantRepositoryPort,
    private readonly configService: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const autoSeed =
      this.configService.get<string>('AUTO_SEED_DEFAULT_TENANT') !== 'false';
    if (!autoSeed) {
      return;
    }

    await this.ensureDefaultTenantSeeded();
  }

  async ensureDefaultTenantSeeded(): Promise<Tenant | null> {
    const envPhoneNumberId = cleanEnvValue(
      this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID'),
    );
    const envAccessToken = cleanEnvValue(
      this.configService.get<string>('WHATSAPP_ACCESS_TOKEN'),
    );
    const envAiModel = cleanEnvValue(
      this.configService.get<string>('WHATSAPP_AI_MODEL'),
    );
    const envAdminPhone = cleanEnvValue(
      this.configService.get<string>('WHATSAPP_ADMIN_PHONE'),
    );
    const envTtl = Number(
      this.configService.get<string>('WHATSAPP_HANDOFF_TTL_HOURS'),
    );
    const notificationEmails = parseCommaSeparatedList(
      this.configService.get<string>('EMAIL_TO'),
    );

    const existing = await this.tenantRepo.findBySlug(DEFAULT_TENANT_SLUG);
    if (existing) {
      if (
        existing.phoneNumberId === UNCONFIGURED_PHONE_NUMBER_ID &&
        envPhoneNumberId &&
        /^\d{1,80}$/.test(envPhoneNumberId)
      ) {
        return this.tenantRepo.updatePhoneNumberIfUnconfigured(
          existing.id,
          UNCONFIGURED_PHONE_NUMBER_ID,
          envPhoneNumberId,
        );
      }
      return existing;
    }

    if (!envPhoneNumberId || !/^\d{1,80}$/.test(envPhoneNumberId)) {
      return null;
    }

    const seed = buildDefaultPuntocodeRandomTenantSeed({
      phoneNumberId: envPhoneNumberId,
      whatsappAccessToken: envAccessToken,
      aiModel: envAiModel,
      handoffTtlHours: Number.isFinite(envTtl) && envTtl > 0 ? envTtl : 24,
      notificationEmails: notificationEmails.length
        ? notificationEmails
        : undefined,
      notificationWhatsapp: envAdminPhone,
    });

    const { inserted, tenant } =
      await this.tenantRepo.insertIfSlugMissing(seed);
    if (inserted) {
      this.logger.log(`Seeded default tenant "${tenant.slug}"`);
    }
    return tenant;
  }

  async resolveTenantByPhoneNumberId(
    phoneNumberId?: string,
  ): Promise<Tenant | null> {
    if (!phoneNumberId || !/^\d{1,80}$/.test(phoneNumberId)) {
      return null;
    }
    return this.tenantRepo.findActiveByPhoneNumberId(phoneNumberId);
  }

  async findAll(): Promise<Tenant[]> {
    return this.tenantRepo.findAll();
  }

  async findById(id: string): Promise<Tenant> {
    const tenant = await this.tenantRepo.findById(id);
    if (!tenant) {
      throw new TenantNotFoundError(id);
    }
    return tenant;
  }

  async create(input: CreateTenantInput): Promise<Tenant> {
    const duplicate = await this.tenantRepo.findDuplicate(
      input.slug,
      input.phoneNumberId,
    );
    if (duplicate) {
      throw new TenantConflictError(
        'A tenant with the same slug or phoneNumberId already exists',
      );
    }

    return this.tenantRepo.create({
      slug: input.slug,
      name: input.name,
      phoneNumberId: input.phoneNumberId,
      displayPhoneNumber: input.displayPhoneNumber,
      whatsappAccessToken: input.whatsappAccessToken ?? null,
      aiApiKey: input.aiApiKey ?? null,
      aiModel: input.aiModel || 'openrouter/free',
      handoffTtlHours: input.handoffTtlHours ?? 24,
      notificationEmails: input.notificationEmails ?? [],
      notificationWhatsapp: input.notificationWhatsapp ?? null,
      welcomeBody:
        input.welcomeBody ||
        `¡Hola! 👋 Bienvenido a ${input.name}. ¿En qué podemos ayudarte hoy?`,
      welcomeFooter: input.welcomeFooter ?? 'Elegí una opción o escribinos',
      profiles: input.profiles,
      isActive: input.isActive ?? true,
    });
  }

  async update(id: string, input: UpdateTenantInput): Promise<Tenant> {
    const existing = await this.findById(id);

    if (input.slug && input.slug !== existing.slug) {
      const slugConflict = await this.tenantRepo.findBySlug(input.slug);
      if (slugConflict) {
        throw new TenantConflictError(`Slug "${input.slug}" is already in use`);
      }
    }

    if (input.phoneNumberId && input.phoneNumberId !== existing.phoneNumberId) {
      const phoneConflict = await this.tenantRepo.findByPhoneNumberId(
        input.phoneNumberId,
      );
      if (phoneConflict) {
        throw new TenantConflictError(
          `phoneNumberId "${input.phoneNumberId}" is already in use`,
        );
      }
    }

    const updated: Tenant = {
      ...existing,
      ...input,
      whatsappAccessToken:
        input.whatsappAccessToken !== undefined
          ? input.whatsappAccessToken
          : existing.whatsappAccessToken,
      aiApiKey:
        input.aiApiKey !== undefined ? input.aiApiKey : existing.aiApiKey,
      notificationEmails:
        input.notificationEmails ?? existing.notificationEmails,
      notificationWhatsapp:
        input.notificationWhatsapp !== undefined
          ? input.notificationWhatsapp
          : existing.notificationWhatsapp,
      welcomeFooter:
        input.welcomeFooter !== undefined
          ? input.welcomeFooter
          : existing.welcomeFooter,
      profiles: input.profiles ?? existing.profiles,
    };

    return this.tenantRepo.save(updated);
  }
}
