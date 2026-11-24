import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminApiKeyGuard } from '../../../common/guards/admin-api-key.guard';
import { ApiAdminAuth } from '../../../common/swagger/common-swagger.decorators';
import { WhatsappBotService } from '../../application/whatsapp-bot.service';
import {
  ApiListWhatsappSessions,
  ApiResetWhatsappSession,
} from './decorators/whatsapp-admin-swagger.decorators';
import { ListSessionsQueryDto } from './dto/list-sessions-query.dto';
import { WhatsappSessionResponseDto } from './dto/whatsapp-session-response.dto';
import { executeWhatsappHttp } from './utils/whatsapp-exception.util';

@ApiTags('Admin · Sessions')
@ApiAdminAuth()
@UseGuards(AdminApiKeyGuard)
@Controller('admin/sessions')
export class WhatsappAdminController {
  constructor(private readonly botService: WhatsappBotService) {}

  @Get()
  @ApiListWhatsappSessions()
  async findAll(
    @Query() query: ListSessionsQueryDto,
  ): Promise<WhatsappSessionResponseDto[]> {
    return executeWhatsappHttp(async () => {
      const sessions = await this.botService.findSessions(
        query.tenantId,
        query.limit ?? 50,
      );
      return sessions.map(WhatsappSessionResponseDto.fromDomain);
    });
  }

  @Post(':sessionId/reset')
  @ApiResetWhatsappSession()
  async reset(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
  ): Promise<WhatsappSessionResponseDto> {
    return executeWhatsappHttp(async () =>
      WhatsappSessionResponseDto.fromDomain(
        await this.botService.resetSession(sessionId),
      ),
    );
  }
}
