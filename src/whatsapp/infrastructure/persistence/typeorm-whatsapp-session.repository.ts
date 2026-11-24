import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WhatsappSession } from '../../domain/models/whatsapp-session.model';
import {
  NewWhatsappSessionRecord,
  WhatsappSessionRepositoryPort,
} from '../../domain/ports/session-repository.port';
import { WhatsappSessionMapper } from './whatsapp-session.mapper';
import { WhatsappSessionOrmEntity } from './whatsapp-session.orm-entity';

@Injectable()
export class TypeOrmWhatsappSessionRepository implements WhatsappSessionRepositoryPort {
  constructor(
    @InjectRepository(WhatsappSessionOrmEntity)
    private readonly repo: Repository<WhatsappSessionOrmEntity>,
  ) {}

  async findRecent(tenantId?: string, limit = 50): Promise<WhatsappSession[]> {
    const rows = await this.repo.find({
      where: tenantId ? { tenantId } : {},
      order: { lastInteractionAt: 'DESC' },
      take: limit,
    });
    return rows.map(WhatsappSessionMapper.toDomain);
  }

  async findById(sessionId: string): Promise<WhatsappSession | null> {
    const row = await this.repo.findOne({ where: { id: sessionId } });
    return row ? WhatsappSessionMapper.toDomain(row) : null;
  }

  async findByTenantAndPhone(
    tenantId: string,
    phoneNumber: string,
  ): Promise<WhatsappSession | null> {
    const row = await this.repo.findOne({ where: { tenantId, phoneNumber } });
    return row ? WhatsappSessionMapper.toDomain(row) : null;
  }

  createDraft(input: NewWhatsappSessionRecord): WhatsappSession {
    return this.repo.create(input);
  }

  async save(session: WhatsappSession): Promise<WhatsappSession> {
    const saved = await this.repo.save(session);
    return WhatsappSessionMapper.toDomain(saved);
  }
}
