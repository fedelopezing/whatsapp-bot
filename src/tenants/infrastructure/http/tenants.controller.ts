import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminApiKeyGuard } from '../../../common/guards/admin-api-key.guard';
import { ApiAdminAuth } from '../../../common/swagger/common-swagger.decorators';
import { TenantsService } from '../../application/tenants.service';
import {
  ApiCreateTenant,
  ApiGetTenant,
  ApiListTenants,
  ApiUpdateTenant,
} from './decorators/tenants-swagger.decorators';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { TenantResponseDto } from './dto/tenant-response.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { executeTenantHttp } from './utils/tenant-exception.util';

@ApiTags('Admin · Tenants')
@ApiAdminAuth()
@UseGuards(AdminApiKeyGuard)
@Controller('admin/tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Get()
  @ApiListTenants()
  async findAll(): Promise<TenantResponseDto[]> {
    return executeTenantHttp(async () => {
      const tenants = await this.tenantsService.findAll();
      return tenants.map(TenantResponseDto.fromDomain);
    });
  }

  @Get(':id')
  @ApiGetTenant()
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TenantResponseDto> {
    return executeTenantHttp(async () =>
      TenantResponseDto.fromDomain(await this.tenantsService.findById(id)),
    );
  }

  @Post()
  @ApiCreateTenant()
  async create(@Body() dto: CreateTenantDto): Promise<TenantResponseDto> {
    return executeTenantHttp(async () =>
      TenantResponseDto.fromDomain(await this.tenantsService.create(dto)),
    );
  }

  @Patch(':id')
  @ApiUpdateTenant()
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTenantDto,
  ): Promise<TenantResponseDto> {
    return executeTenantHttp(async () =>
      TenantResponseDto.fromDomain(await this.tenantsService.update(id, dto)),
    );
  }
}
