import {
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiQuery,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { AdminApiKeyGuard } from '../common/guards/admin-api-key.guard';
import { WhatsappSession } from './entities/whatsapp-session.entity';
import { WhatsappBotService } from './services/whatsapp-bot.service';

@ApiTags('Admin · Sessions')
@ApiSecurity('x-api-key')
@UseGuards(AdminApiKeyGuard)
@Controller('admin/sessions')
export class WhatsappAdminController {
  constructor(private readonly botService: WhatsappBotService) {}

  @Get()
  @ApiOperation({ summary: 'Listar sesiones recientes de WhatsApp por tenant' })
  @ApiQuery({ name: 'tenantId', required: false })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(
    @Query('tenantId') tenantId?: string,
    @Query('limit') limit?: string,
  ): Promise<WhatsappSession[]> {
    const parsedLimit = limit ? Number(limit) : 50;
    const safeLimit =
      Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : 50;
    return this.botService.findSessions(tenantId, safeLimit);
  }

  @Post(':sessionId/reset')
  @ApiOperation({
    summary:
      'Reactivar manualmente el bot para una sesión en HUMAN_HANDOFF antes de las 24h',
  })
  reset(@Param('sessionId') sessionId: string): Promise<WhatsappSession> {
    return this.botService.resetSession(sessionId);
  }
}
