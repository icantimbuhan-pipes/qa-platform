import {
  Controller,
  Patch,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles, CurrentUser } from '../common/decorators';
import type { AuthUser } from '@qa/types';
import { QaChecklistsService } from './qa-checklists.service';
import { UpdateQaItemDto } from './dto/update-qa-item.dto';

@ApiTags('QA Items')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller({ path: 'qa-items', version: '1' })
export class QaItemsController {
  constructor(private readonly service: QaChecklistsService) {}

  @Patch(':id')
  @Roles('Admin', 'QALead')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateQaItemDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.updateItem(id, dto, user.organizationId);
    return { data };
  }

  @Delete(':id')
  @Roles('Admin', 'QALead')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    await this.service.removeItem(id, user.organizationId);
  }
}
