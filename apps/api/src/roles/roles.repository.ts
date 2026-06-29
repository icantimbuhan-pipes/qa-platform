import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RolesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string) {
    return this.prisma.role.findMany({
      where: { organizationId },
      include: {
        rolePermissions: {
          include: { permission: true },
        },
      },
      orderBy: { type: 'asc' },
    });
  }

  async findById(id: string, organizationId: string) {
    return this.prisma.role.findFirst({
      where: { id, organizationId },
    });
  }

  async assignRole(roleId: string, userId: string, organizationId: string) {
    return this.prisma.userRole.upsert({
      where: { userId_roleId: { userId, roleId } },
      update: { organizationId },
      create: { userId, roleId, organizationId },
    });
  }
}
