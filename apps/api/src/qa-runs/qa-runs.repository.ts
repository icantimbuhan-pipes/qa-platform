import { Injectable } from '@nestjs/common';
import { QaRunStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QaRunsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string) {
    return this.prisma.qaRun.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
      include: {
        checklist: { select: { name: true } },
        provider: { select: { name: true } },
        triggeredBy: { select: { email: true } },
      },
    });
  }

  async findById(id: string, organizationId: string) {
    return this.prisma.qaRun.findFirst({
      where: { id, organizationId },
      include: {
        checklist: { select: { name: true } },
        provider: { select: { name: true } },
        triggeredBy: { select: { email: true } },
        results: {
          orderBy: [
            { item: { section: { order: 'asc' } } },
            { item: { order: 'asc' } },
          ],
          include: {
            item: {
              select: {
                name: true,
                order: true,
                callAction: true,
                section: { select: { name: true, order: true } },
              },
            },
          },
        },
      },
    });
  }

  async findChecklistWithItems(checklistId: string, organizationId: string) {
    return this.prisma.qaChecklist.findFirst({
      where: { id: checklistId, organizationId },
      include: {
        sections: {
          include: { items: { select: { id: true } } },
        },
      },
    });
  }

  async findProviderInOrg(providerId: string, organizationId: string) {
    return this.prisma.qaProvider.findFirst({
      where: { id: providerId, organizationId },
      select: { id: true },
    });
  }

  async create(data: {
    organizationId: string;
    checklistId: string;
    providerId: string;
    triggeredById: string;
  }) {
    return this.prisma.qaRun.create({ data });
  }

  async createResults(results: Array<{ runId: string; itemId: string }>) {
    return this.prisma.qaRunResult.createMany({ data: results });
  }

  async update(
    id: string,
    data: { status?: QaRunStatus; notes?: string | null },
  ) {
    return this.prisma.qaRun.update({ where: { id }, data });
  }
}
