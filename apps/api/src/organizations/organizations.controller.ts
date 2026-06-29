import { Controller, Get, Patch, Param, Body, UseGuards, ForbiddenException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrganizationsService } from './organizations.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles, CurrentUser } from '../common/decorators';
import type { AuthUser, Organization } from '@qa/types';
import { UpdateOrganizationDto } from './dto/update-organization.dto';

@ApiTags('organizations')
@ApiBearerAuth()
@Controller({ path: 'organizations', version: '1' })
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrganizationsController {
  constructor(private readonly orgsService: OrganizationsService) {}

  @Get(':id')
  @Roles('Admin')
  @ApiOperation({ summary: 'Get organization by ID' })
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ): Promise<Organization> {
    if (id !== user.organizationId) {
      throw new ForbiddenException('Cannot access other organizations');
    }
    return this.orgsService.findOne(id);
  }

  @Patch(':id')
  @Roles('Admin')
  @ApiOperation({ summary: 'Update organization settings' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateOrganizationDto,
    @CurrentUser() user: AuthUser,
  ): Promise<Organization> {
    if (id !== user.organizationId) {
      throw new ForbiddenException('Cannot access other organizations');
    }
    return this.orgsService.update(id, dto, user);
  }
}
