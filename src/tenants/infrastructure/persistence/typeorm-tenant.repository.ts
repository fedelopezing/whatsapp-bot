import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DEFAULT_TENANT_SLUG } from '../../domain/constants/default-puntocode-random.seed';
import { Tenant } from '../../domain/models/tenant.model';
import {
  NewTenantRecord,
  TenantRepositoryPort,
} from '../../domain/ports/tenant-repository.port';
import { TenantMapper } from './tenant.mapper';
import { WhatsappTenantOrmEntity } from './whatsapp-tenant.orm-entity';

@Injectable()
export class TypeOrmTenantRepository implements TenantRepositoryPort {
  constructor(
    @InjectRepository(WhatsappTenantOrmEntity)
    private readonly repo: Repository<WhatsappTenantOrmEntity>,
  ) {}

  async findAll(): Promise<Tenant[]> {
    const rows = await this.repo.find({ order: { createdAt: 'ASC' } });
    return rows.map(TenantMapper.toDomain);
  }

  async findById(id: string): Promise<Tenant | null> {
    const row = await this.repo.findOne({ where: { id } });
    return row ? TenantMapper.toDomain(row) : null;
  }

  async findBySlug(slug: string): Promise<Tenant | null> {
    const row = await this.repo.findOne({ where: { slug } });
    return row ? TenantMapper.toDomain(row) : null;
  }

  async findByPhoneNumberId(phoneNumberId: string): Promise<Tenant | null> {
    const row = await this.repo.findOne({ where: { phoneNumberId } });
    return row ? TenantMapper.toDomain(row) : null;
  }

  async findActiveByPhoneNumberId(
    phoneNumberId: string,
  ): Promise<Tenant | null> {
    const row = await this.repo.findOne({
      where: { phoneNumberId, isActive: true },
    });
    return row ? TenantMapper.toDomain(row) : null;
  }

  async findDuplicate(
    slug: string,
    phoneNumberId: string,
  ): Promise<Tenant | null> {
    const row = await this.repo.findOne({
      where: [{ slug }, { phoneNumberId }],
    });
    return row ? TenantMapper.toDomain(row) : null;
  }

  async create(input: NewTenantRecord): Promise<Tenant> {
    const entity = this.repo.create(input);
    const saved = await this.repo.save(entity);
    return TenantMapper.toDomain(saved);
  }

  async save(tenant: Tenant): Promise<Tenant> {
    const saved = await this.repo.save(tenant);
    return TenantMapper.toDomain(saved);
  }

  async updatePhoneNumberIfUnconfigured(
    id: string,
    unconfiguredPhoneNumberId: string,
    phoneNumberId: string,
  ): Promise<Tenant> {
    await this.repo.update(
      { id, phoneNumberId: unconfiguredPhoneNumberId },
      { phoneNumberId },
    );
    const updated = await this.repo.findOneByOrFail({ id });
    return TenantMapper.toDomain(updated);
  }

  async insertIfSlugMissing(
    seed: NewTenantRecord,
  ): Promise<{ inserted: boolean; tenant: Tenant }> {
    const inserted = await this.repo
      .createQueryBuilder()
      .insert()
      .values(seed)
      .onConflict('("slug") DO NOTHING')
      .returning('id')
      .execute();

    const saved = await this.repo.findOneByOrFail({
      slug: DEFAULT_TENANT_SLUG,
    });
    return {
      inserted: inserted.raw.length > 0,
      tenant: TenantMapper.toDomain(saved),
    };
  }
}
