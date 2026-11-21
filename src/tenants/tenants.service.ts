import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  buildDefaultPuntocodeRandomTenantSeed,
  DEFAULT_TENANT_SLUG,
} from './constants/default-puntocode-random.seed';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { WhatsappTenant } from './entities/whatsapp-tenant.entity';

@Injectable()
export class TenantsService implements OnApplicationBootstrap {
  private readonly logger = new Logger(TenantsService.name);

  constructor(
    @InjectRepository(WhatsappTenant)
    private readonly tenantRepo: Repository<WhatsappTenant>,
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

  async ensureDefaultTenantSeeded(): Promise<WhatsappTenant> {
    const envPhoneNumberId = this.cleanEnvValue(
      this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID'),
    );
    const envAccessToken = this.cleanEnvValue(
      this.configService.get<string>('WHATSAPP_ACCESS_TOKEN'),
    );
    const envAiModel = this.cleanEnvValue(
      this.configService.get<string>('WHATSAPP_AI_MODEL'),
    );
    const envAdminPhone = this.cleanEnvValue(
      this.configService.get<string>('WHATSAPP_ADMIN_PHONE'),
    );
    const envTtl = Number(
      this.configService.get<string>('WHATSAPP_HANDOFF_TTL_HOURS'),
    );
    const emailRaw = this.configService.get<string>('EMAIL_TO');
    const notificationEmails = emailRaw
      ? emailRaw
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      : undefined;

    const existing = await this.tenantRepo.findOne({
      where: { slug: DEFAULT_TENANT_SLUG },
    });

    if (existing) {
      if (
        existing.phoneNumberId === 'DEFAULT_PHONE_NUMBER_ID' &&
        envPhoneNumberId
      ) {
        existing.phoneNumberId = envPhoneNumberId;
        await this.tenantRepo.save(existing);
      }
      return existing;
    }

    const seed = buildDefaultPuntocodeRandomTenantSeed({
      phoneNumberId: envPhoneNumberId,
      whatsappAccessToken: envAccessToken,
      aiModel: envAiModel,
      handoffTtlHours: Number.isFinite(envTtl) && envTtl > 0 ? envTtl : 24,
      notificationEmails,
      notificationWhatsapp: envAdminPhone,
    });

    const created = this.tenantRepo.create(seed);
    const saved = await this.tenantRepo.save(created);
    this.logger.log(
      `Seeded default tenant "${saved.slug}" (phoneNumberId=${saved.phoneNumberId})`,
    );
    return saved;
  }

  async resolveTenantByPhoneNumberId(
    phoneNumberId?: string,
  ): Promise<WhatsappTenant | null> {
    if (phoneNumberId) {
      const exact = await this.tenantRepo.findOne({
        where: { phoneNumberId, isActive: true },
      });
      if (exact) {
        return exact;
      }
    }

    const defaultTenant = await this.tenantRepo.findOne({
      where: { slug: DEFAULT_TENANT_SLUG, isActive: true },
    });

    if (
      defaultTenant &&
      defaultTenant.phoneNumberId === 'DEFAULT_PHONE_NUMBER_ID'
    ) {
      return defaultTenant;
    }

    return null;
  }

  async findAll(): Promise<WhatsappTenant[]> {
    return this.tenantRepo.find({ order: { createdAt: 'ASC' } });
  }

  async findById(id: string): Promise<WhatsappTenant> {
    const tenant = await this.tenantRepo.findOne({ where: { id } });
    if (!tenant) {
      throw new NotFoundException(`Tenant with id "${id}" not found`);
    }
    return tenant;
  }

  async create(dto: CreateTenantDto): Promise<WhatsappTenant> {
    const duplicate = await this.tenantRepo.findOne({
      where: [{ slug: dto.slug }, { phoneNumberId: dto.phoneNumberId }],
    });
    if (duplicate) {
      throw new ConflictException(
        'A tenant with the same slug or phoneNumberId already exists',
      );
    }

    const entity = this.tenantRepo.create({
      ...dto,
      welcomeBody:
        dto.welcomeBody ||
        `¡Hola! 👋 Bienvenido a ${dto.name}. ¿En qué podemos ayudarte hoy?`,
      welcomeFooter: dto.welcomeFooter ?? 'Elegí una opción o escribinos',
      notificationEmails: dto.notificationEmails ?? [],
      aiModel: dto.aiModel || 'openrouter/free',
      handoffTtlHours: dto.handoffTtlHours ?? 24,
      isActive: dto.isActive ?? true,
    });

    return this.tenantRepo.save(entity);
  }

  async update(id: string, dto: UpdateTenantDto): Promise<WhatsappTenant> {
    const existing = await this.findById(id);

    if (dto.slug && dto.slug !== existing.slug) {
      const slugConflict = await this.tenantRepo.findOne({
        where: { slug: dto.slug },
      });
      if (slugConflict) {
        throw new ConflictException(`Slug "${dto.slug}" is already in use`);
      }
    }

    if (dto.phoneNumberId && dto.phoneNumberId !== existing.phoneNumberId) {
      const phoneConflict = await this.tenantRepo.findOne({
        where: { phoneNumberId: dto.phoneNumberId },
      });
      if (phoneConflict) {
        throw new ConflictException(
          `phoneNumberId "${dto.phoneNumberId}" is already in use`,
        );
      }
    }

    Object.assign(existing, dto);
    return this.tenantRepo.save(existing);
  }

  private cleanEnvValue(value?: string): string | undefined {
    const trimmed = value?.trim();
    if (!trimmed || trimmed.startsWith('your_')) {
      return undefined;
    }
    return trimmed;
  }
}
