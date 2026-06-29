import {
  Controller,
  Get,
  Post,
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
import { CreateQaChecklistDto } from './dto/create-qa-checklist.dto';
import { UpdateQaChecklistDto } from './dto/update-qa-checklist.dto';
import { CreateQaSectionDto } from './dto/create-qa-section.dto';

@ApiTags('QA Checklists')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller({ path: 'qa-checklists', version: '1' })
export class QaChecklistsController {
  constructor(private readonly service: QaChecklistsService) {}

  @Get()
  @Roles('Admin', 'QALead', 'User')
  async findAll(@CurrentUser() user: AuthUser) {
    const data = await this.service.findAll(user.organizationId);
    return { data };
  }

  @Get(':id')
  @Roles('Admin', 'QALead', 'User')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.findOne(id, user.organizationId);
    return { data };
  }

  @Post()
  @Roles('Admin', 'QALead')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateQaChecklistDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.create(dto, user.organizationId);
    return { data };
  }

  @Patch(':id')
  @Roles('Admin', 'QALead')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateQaChecklistDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.update(id, dto, user.organizationId);
    return { data };
  }

  @Delete(':id')
  @Roles('Admin', 'QALead')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    await this.service.remove(id, user.organizationId);
  }

  @Post(':id/sections')
  @Roles('Admin', 'QALead')
  @HttpCode(HttpStatus.CREATED)
  async addSection(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateQaSectionDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.addSection(id, dto, user.organizationId);
    return { data };
  }
}
