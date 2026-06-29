import {
  Controller,
  Patch,
  Delete,
  Post,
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
import { UpdateQaSectionDto } from './dto/update-qa-section.dto';
import { CreateQaItemDto } from './dto/create-qa-item.dto';

@ApiTags('QA Sections')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller({ path: 'qa-sections', version: '1' })
export class QaSectionsController {
  constructor(private readonly service: QaChecklistsService) {}

  @Patch(':id')
  @Roles('Admin', 'QALead')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateQaSectionDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.updateSection(id, dto, user.organizationId);
    return { data };
  }

  @Delete(':id')
  @Roles('Admin', 'QALead')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    await this.service.removeSection(id, user.organizationId);
  }

  @Post(':id/items')
  @Roles('Admin', 'QALead')
  @HttpCode(HttpStatus.CREATED)
  async addItem(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateQaItemDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.addItem(id, dto, user.organizationId);
    return { data };
  }
}
