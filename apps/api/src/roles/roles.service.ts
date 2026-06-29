import { Injectable, NotFoundException } from '@nestjs/common';
import { RolesRepository } from './roles.repository';
import { UsersRepository } from '../users/users.repository';

@Injectable()
export class RolesService {
  constructor(
    private readonly rolesRepository: RolesRepository,
    private readonly usersRepository: UsersRepository,
  ) {}

  async findAll(organizationId: string) {
    return this.rolesRepository.findAll(organizationId);
  }

  async assignRole(roleId: string, userId: string, organizationId: string) {
    const [role, user] = await Promise.all([
      this.rolesRepository.findById(roleId, organizationId),
      this.usersRepository.findById(userId, organizationId),
    ]);

    if (!role) throw new NotFoundException('Role not found');
    if (!user) throw new NotFoundException('User not found');

    return this.rolesRepository.assignRole(roleId, userId, organizationId);
  }
}
