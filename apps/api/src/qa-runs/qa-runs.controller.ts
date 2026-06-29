import {
  Controller,
  Get,
  Post,
  Patch,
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
import { QaRunsService } from './qa-runs.service';
import { CreateQaRunDto } from './dto/create-qa-run.dto';
import { UpdateQaRunDto } from './dto/update-qa-run.dto';

@ApiTags('QA Runs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller({ path: 'qa-runs', version: '1' })
export class QaRunsController {
  constructor(private readonly service: QaRunsService) {}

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
  @Roles('Admin', 'QALead', 'User')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateQaRunDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.create(dto, user.organizationId, user.userId);
    return { data };
  }

  @Patch(':id')
  @Roles('Admin', 'QALead', 'User')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateQaRunDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.update(id, dto, user.organizationId);
    return { data };
  }
}
