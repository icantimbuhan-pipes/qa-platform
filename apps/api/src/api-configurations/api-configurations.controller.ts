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
import { ApiConfigurationsService } from './api-configurations.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles, CurrentUser } from '../common/decorators';
import type { AuthUser } from '@qa/types';
import type { ApiConfigurationResponseDto } from './dto/api-configuration-response.dto';
import { CreateApiConfigurationDto } from './dto/create-api-configuration.dto';
import { UpdateApiConfigurationDto } from './dto/update-api-configuration.dto';

@ApiTags('api-configurations')
@ApiBearerAuth()
@Controller({ path: 'api-configurations', version: '1' })
@UseGuards(JwtAuthGuard, RolesGuard)
export class ApiConfigurationsController {
  constructor(private readonly apiConfigsService: ApiConfigurationsService) {}

  @Get()
  @Roles('Admin')
  @ApiOperation({ summary: 'List all API configurations' })
  findAll(@CurrentUser() user: AuthUser): Promise<ApiConfigurationResponseDto[]> {
    return this.apiConfigsService.findAll(user.organizationId);
  }

  @Post()
  @Roles('Admin')
  @ApiOperation({ summary: 'Create an API configuration' })
  create(
    @Body() dto: CreateApiConfigurationDto,
    @CurrentUser() user: AuthUser,
  ): Promise<ApiConfigurationResponseDto> {
    return this.apiConfigsService.create(dto, user);
  }

  @Get(':id')
  @Roles('Admin')
  @ApiOperation({ summary: 'Get API configuration by ID' })
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ): Promise<ApiConfigurationResponseDto> {
    return this.apiConfigsService.findOne(id, user.organizationId);
  }

  @Patch(':id')
  @Roles('Admin')
  @ApiOperation({ summary: 'Update an API configuration' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateApiConfigurationDto,
    @CurrentUser() user: AuthUser,
  ): Promise<ApiConfigurationResponseDto> {
    return this.apiConfigsService.update(id, dto, user);
  }

  @Delete(':id')
  @Roles('Admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an API configuration' })
  remove(@Param('id') id: string, @CurrentUser() user: AuthUser): Promise<void> {
    return this.apiConfigsService.remove(id, user);
  }
}
