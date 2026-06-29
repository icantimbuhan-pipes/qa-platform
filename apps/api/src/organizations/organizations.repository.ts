import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrganizationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string) {
    return this.prisma.organization.findUnique({
      where: { id },
    });
  }

  async update(
    id: string,
    data: {
      name?: string;
      website?: string | null;
      logoUrl?: string | null;
      primaryColor?: string | null;
    },
  ) {
    return this.prisma.organization.update({
      where: { id },
      data,
    });
  }
}
