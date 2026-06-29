import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import bcrypt from 'bcrypt';
import { UsersRepository } from './users.repository';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { UserResponseDto } from './dto/user-response.dto';
import type { Role, AuthUser } from '@qa/types';
import type { CreateUserDto } from './dto/create-user.dto';
import type { UpdateUserDto } from './dto/update-user.dto';
import type { RoleType } from '@prisma/client';

type UserWithRoles = NonNullable<Awaited<ReturnType<UsersRepository['findById']>>>;

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async findAll(organizationId: string): Promise<UserResponseDto[]> {
    const users = await this.usersRepository.findAll(organizationId);
    return users.map((u) => this.toResponse(u));
  }

  async findOne(id: string, organizationId: string): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(id, organizationId);
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    return this.toResponse(user);
  }

  async create(dto: CreateUserDto, actor: AuthUser): Promise<UserResponseDto> {
    const existing = await this.usersRepository.findByEmail(dto.email);
    if (existing && existing.organizationId === actor.organizationId) {
      throw new ConflictException('A user with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.usersRepository.create({
      name: dto.name,
      email: dto.email,
      passwordHash,
      organizationId: actor.organizationId,
    });

    const role = await this.usersRepository.findRoleByType(
      dto.role as RoleType,
      actor.organizationId,
    );
    if (role) {
      await this.usersRepository.assignRole(user.id, role.id, actor.organizationId);
    }

    await this.auditLogsService.log({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      actorEmail: actor.email,
      action: 'USER_CREATED',
      resourceType: 'User',
      resourceId: user.id,
      metadata: { email: user.email, role: dto.role },
    });

    const fresh = await this.usersRepository.findById(user.id, actor.organizationId);
    return this.toResponse(fresh!);
  }

  async update(id: string, dto: UpdateUserDto, actor: AuthUser): Promise<UserResponseDto> {
    const existing = await this.usersRepository.findById(id, actor.organizationId);
    if (!existing) {
      throw new NotFoundException('User not found');
    }

    const updated = await this.usersRepository.update(id, actor.organizationId, dto);

    await this.auditLogsService.log({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      actorEmail: actor.email,
      action: 'USER_UPDATED',
      resourceType: 'User',
      resourceId: id,
      metadata: dto as Record<string, unknown>,
    });

    return this.toResponse(updated);
  }

  async setStatus(id: string, isActive: boolean, actor: AuthUser): Promise<UserResponseDto> {
    const existing = await this.usersRepository.findById(id, actor.organizationId);
    if (!existing) {
      throw new NotFoundException('User not found');
    }

    const updated = await this.usersRepository.setActive(id, actor.organizationId, isActive);

    await this.auditLogsService.log({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      actorEmail: actor.email,
      action: isActive ? 'USER_REACTIVATED' : 'USER_DEACTIVATED',
      resourceType: 'User',
      resourceId: id,
    });

    return this.toResponse(updated);
  }

  async assignRole(userId: string, roleType: string, actor: AuthUser): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(userId, actor.organizationId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const role = await this.usersRepository.findRoleByType(
      roleType as RoleType,
      actor.organizationId,
    );
    if (!role) {
      throw new NotFoundException(`Role '${roleType}' not found`);
    }

    await this.usersRepository.assignRole(userId, role.id, actor.organizationId);

    await this.auditLogsService.log({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      actorEmail: actor.email,
      action: 'ROLE_ASSIGNED',
      resourceType: 'User',
      resourceId: userId,
      metadata: { role: roleType },
    });

    const fresh = await this.usersRepository.findById(userId, actor.organizationId);
    return this.toResponse(fresh!);
  }

  async removeRole(userId: string, roleType: string, actor: AuthUser): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(userId, actor.organizationId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const count = await this.usersRepository.countUserRoles(userId);
    if (count <= 1) {
      throw new BadRequestException('Cannot remove the last role from a user');
    }

    const role = await this.usersRepository.findRoleByType(
      roleType as RoleType,
      actor.organizationId,
    );
    if (!role) {
      throw new NotFoundException(`Role '${roleType}' not found`);
    }

    await this.usersRepository.removeRole(userId, role.id);

    await this.auditLogsService.log({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      actorEmail: actor.email,
      action: 'ROLE_REMOVED',
      resourceType: 'User',
      resourceId: userId,
      metadata: { role: roleType },
    });

    const fresh = await this.usersRepository.findById(userId, actor.organizationId);
    return this.toResponse(fresh!);
  }

  private toResponse(user: UserWithRoles): UserResponseDto {
    const firstRole = user.userRoles[0];
    const dto = new UserResponseDto();
    dto.id = user.id;
    dto.email = user.email;
    dto.name = user.name;
    dto.isActive = user.isActive;
    dto.role = (firstRole?.role.type ?? 'User') as Role;
    dto.organizationId = user.organizationId;
    dto.createdAt = user.createdAt;
    dto.updatedAt = user.updatedAt;
    return dto;
  }
}
