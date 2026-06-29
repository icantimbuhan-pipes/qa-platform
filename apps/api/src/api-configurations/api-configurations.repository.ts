import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { ApiProvider, ApiEnvironment } from '@qa/types';

@Injectable()
export class ApiConfigurationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string) {
    return this.prisma.apiConfiguration.findMany({
      where: { organizationId },
      orderBy: [{ provider: 'asc' }, { environment: 'asc' }],
    });
  }

  async findById(id: string, organizationId: string) {
    return this.prisma.apiConfiguration.findFirst({
      where: { id, organizationId },
    });
  }

  async findByProviderEnvironment(
    organizationId: string,
    provider: ApiProvider,
    environment: ApiEnvironment,
  ) {
    return this.prisma.apiConfiguration.findUnique({
      where: {
        organizationId_provider_environment: { organizationId, provider, environment },
      },
    });
  }

  async create(data: {
    organizationId: string;
    provider: ApiProvider;
    environment: ApiEnvironment;
    name: string;
    baseUrl: string;
    apiKey: string;
    isActive?: boolean;
  }) {
    return this.prisma.apiConfiguration.create({ data });
  }

  async update(
    id: string,
    data: {
      name?: string;
      baseUrl?: string;
      apiKey?: string;
      isActive?: boolean;
    },
  ) {
    return this.prisma.apiConfiguration.update({ where: { id }, data });
  }

  async delete(id: string) {
    return this.prisma.apiConfiguration.delete({ where: { id } });
  }
}
