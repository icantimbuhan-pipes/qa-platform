import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles, CurrentUser } from '../common/decorators';
import type { AuthUser } from '@qa/types';
import type { UserResponseDto } from './dto/user-response.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('users')
@ApiBearerAuth()
@Controller({ path: 'users', version: '1' })
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles('Admin')
  @ApiOperation({ summary: 'List all users in organization' })
  findAll(@CurrentUser() user: AuthUser): Promise<UserResponseDto[]> {
    return this.usersService.findAll(user.organizationId);
  }

  @Post()
  @Roles('Admin')
  @ApiOperation({ summary: 'Create a new user' })
  create(
    @Body() dto: CreateUserDto,
    @CurrentUser() user: AuthUser,
  ): Promise<UserResponseDto> {
    return this.usersService.create(dto, user);
  }

  @Get(':id')
  @Roles('Admin', 'QALead')
  @ApiOperation({ summary: 'Get user by ID' })
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ): Promise<UserResponseDto> {
    return this.usersService.findOne(id, user.organizationId);
  }

  @Patch(':id')
  @Roles('Admin')
  @ApiOperation({ summary: 'Update user name or email' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() user: AuthUser,
  ): Promise<UserResponseDto> {
    return this.usersService.update(id, dto, user);
  }

  @Patch(':id/status')
  @Roles('Admin')
  @ApiOperation({ summary: 'Activate or deactivate a user' })
  setStatus(
    @Param('id') id: string,
    @Body() body: { isActive: boolean },
    @CurrentUser() user: AuthUser,
  ): Promise<UserResponseDto> {
    return this.usersService.setStatus(id, body.isActive, user);
  }

  @Post(':id/roles/:roleType')
  @Roles('Admin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Assign a role to a user' })
  assignRole(
    @Param('id') id: string,
    @Param('roleType') roleType: string,
    @CurrentUser() user: AuthUser,
  ): Promise<UserResponseDto> {
    return this.usersService.assignRole(id, roleType, user);
  }

  @Patch(':id/roles/:roleType/remove')
  @Roles('Admin')
  @ApiOperation({ summary: 'Remove a role from a user' })
  removeRole(
    @Param('id') id: string,
    @Param('roleType') roleType: string,
    @CurrentUser() user: AuthUser,
  ): Promise<UserResponseDto> {
    return this.usersService.removeRole(id, roleType, user);
  }
}
