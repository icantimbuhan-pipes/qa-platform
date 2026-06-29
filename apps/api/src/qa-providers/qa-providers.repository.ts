import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { QaProviderType } from '@qa/types';

@Injectable()
export class QaProvidersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string) {
    return this.prisma.qaProvider.findMany({
      where: { organizationId },
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string, organizationId: string) {
    return this.prisma.qaProvider.findFirst({
      where: { id, organizationId },
    });
  }

  async findByName(organizationId: string, name: string) {
    return this.prisma.qaProvider.findUnique({
      where: { organizationId_name: { organizationId, name } },
    });
  }

  async create(data: {
    organizationId: string;
    name: string;
    type: QaProviderType;
    phoneNumber?: string | null;
    webhookUrl?: string | null;
    metadata?: Record<string, unknown> | null;
    apiConfigurationId?: string | null;
    isActive?: boolean;
  }) {
    const { metadata, ...rest } = data;
    return this.prisma.qaProvider.create({
      data: {
        ...rest,
        ...(metadata != null ? { metadata: metadata as Prisma.InputJsonValue } : {}),
      },
    });
  }

  async update(
    id: string,
    data: {
      name?: string;
      type?: QaProviderType;
      phoneNumber?: string | null;
      webhookUrl?: string | null;
      metadata?: Record<string, unknown> | null;
      apiConfigurationId?: string | null;
      isActive?: boolean;
    },
  ) {
    const { metadata, apiConfigurationId, ...rest } = data;
    return this.prisma.qaProvider.update({
      where: { id },
      data: {
        ...rest,
        ...(metadata !== undefined
          ? { metadata: metadata != null ? (metadata as Prisma.InputJsonValue) : Prisma.JsonNull }
          : {}),
        ...(apiConfigurationId !== undefined
          ? {
              apiConfiguration: apiConfigurationId
                ? { connect: { id: apiConfigurationId } }
                : { disconnect: true },
            }
          : {}),
      },
    });
  }

  async delete(id: string) {
    return this.prisma.qaProvider.delete({ where: { id } });
  }
}
