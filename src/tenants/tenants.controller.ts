import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { AdminApiKeyGuard } from '../common/guards/admin-api-key.guard';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { WhatsappTenant } from './entities/whatsapp-tenant.entity';
import { TenantsService } from './tenants.service';

@ApiTags('Admin · Tenants')
@ApiSecurity('x-api-key')
@UseGuards(AdminApiKeyGuard)
@Controller('admin/tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos los clientes (Tenants) configurados' })
  findAll(): Promise<WhatsappTenant[]> {
    return this.tenantsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de un Tenant por UUID' })
  findOne(@Param('id') id: string): Promise<WhatsappTenant> {
    return this.tenantsService.findById(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Dar de alta un nuevo cliente (Tenant) con 1 o más perfiles IA',
  })
  create(@Body() dto: CreateTenantDto): Promise<WhatsappTenant> {
    return this.tenantsService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar configuración o prompts de un Tenant' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTenantDto,
  ): Promise<WhatsappTenant> {
    return this.tenantsService.update(id, dto);
  }
}
