import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { RoleType } from '@prisma/client';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string) {
    return this.prisma.user.findFirst({
      where: { email, isActive: true },
      include: {
        userRoles: {
          include: { role: true },
        },
      },
    });
  }

  async findById(id: string, organizationId: string) {
    return this.prisma.user.findFirst({
      where: { id, organizationId },
      include: {
        userRoles: {
          include: { role: true },
        },
      },
    });
  }

  async findAll(organizationId: string) {
    return this.prisma.user.findMany({
      where: { organizationId },
      include: {
        userRoles: {
          include: { role: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
    organizationId: string;
  }) {
    return this.prisma.user.create({
      data,
      include: {
        userRoles: {
          include: { role: true },
        },
      },
    });
  }

  async update(id: string, _organizationId: string, data: { name?: string; email?: string }) {
    return this.prisma.user.update({
      where: { id },
      data,
      include: {
        userRoles: {
          include: { role: true },
        },
      },
    });
  }

  async setActive(id: string, _organizationId: string, isActive: boolean) {
    return this.prisma.user.update({
      where: { id },
      data: { isActive },
      include: {
        userRoles: {
          include: { role: true },
        },
      },
    });
  }

  async findRoleByType(type: RoleType, organizationId: string) {
    return this.prisma.role.findFirst({ where: { type, organizationId } });
  }

  async countUserRoles(userId: string) {
    return this.prisma.userRole.count({ where: { userId } });
  }

  async assignRole(userId: string, roleId: string, organizationId: string) {
    return this.prisma.userRole.upsert({
      where: { userId_roleId: { userId, roleId } },
      update: {},
      create: { userId, roleId, organizationId },
    });
  }

  async removeRole(userId: string, roleId: string) {
    return this.prisma.userRole.delete({
      where: { userId_roleId: { userId, roleId } },
    });
  }
}
