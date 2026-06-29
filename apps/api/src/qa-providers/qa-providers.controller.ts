import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { QaProvidersService } from './qa-providers.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles, CurrentUser } from '../common/decorators';
import type { AuthUser } from '@qa/types';
import type { QaProviderResponseDto } from './dto/qa-provider-response.dto';
import { CreateQaProviderDto } from './dto/create-qa-provider.dto';
import { UpdateQaProviderDto } from './dto/update-qa-provider.dto';

@ApiTags('qa-providers')
@ApiBearerAuth()
@Controller({ path: 'qa-providers', version: '1' })
@UseGuards(JwtAuthGuard, RolesGuard)
export class QaProvidersController {
  constructor(private readonly service: QaProvidersService) {}

  @Get()
  @Roles('Admin', 'QALead', 'User')
  @ApiOperation({ summary: 'List all QA providers' })
  findAll(@CurrentUser() user: AuthUser): Promise<QaProviderResponseDto[]> {
    return this.service.findAll(user.organizationId);
  }

  @Post()
  @Roles('Admin')
  @ApiOperation({ summary: 'Create a QA provider' })
  create(
    @Body() dto: CreateQaProviderDto,
    @CurrentUser() user: AuthUser,
  ): Promise<QaProviderResponseDto> {
    return this.service.create(dto, user);
  }

  @Get(':id')
  @Roles('Admin', 'QALead', 'User')
  @ApiOperation({ summary: 'Get a QA provider by ID' })
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ): Promise<QaProviderResponseDto> {
    return this.service.findOne(id, user.organizationId);
  }

  @Patch(':id')
  @Roles('Admin')
  @ApiOperation({ summary: 'Update a QA provider' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateQaProviderDto,
    @CurrentUser() user: AuthUser,
  ): Promise<QaProviderResponseDto> {
    return this.service.update(id, dto, user);
  }

  @Delete(':id')
  @Roles('Admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a QA provider' })
  remove(@Param('id') id: string, @CurrentUser() user: AuthUser): Promise<void> {
    return this.service.remove(id, user);
  }
}
