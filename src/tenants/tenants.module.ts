import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TenantsService } from './application/tenants.service';
import { TENANT_REPOSITORY } from './domain/ports/tenant-repository.port';
import { TenantsController } from './infrastructure/http/tenants.controller';
import { TypeOrmTenantRepository } from './infrastructure/persistence/typeorm-tenant.repository';
import { WhatsappTenantOrmEntity } from './infrastructure/persistence/whatsapp-tenant.orm-entity';

@Module({
  imports: [TypeOrmModule.forFeature([WhatsappTenantOrmEntity])],
  controllers: [TenantsController],
  providers: [
    {
      provide: TENANT_REPOSITORY,
      useClass: TypeOrmTenantRepository,
    },
    TenantsService,
  ],
  exports: [TenantsService],
})
export class TenantsModule {}
