import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QaChecklistsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string) {
    return this.prisma.qaChecklist.findMany({
      where: { organizationId },
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { sections: true } },
        sections: { select: { _count: { select: { items: true } } } },
      },
    });
  }

  async findById(id: string, organizationId: string) {
    return this.prisma.qaChecklist.findFirst({
      where: { id, organizationId },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: {
            items: {
              orderBy: { order: 'asc' },
              include: {
                subCalls: { orderBy: { order: 'asc' } },
              },
            },
          },
        },
      },
    });
  }

  async create(data: {
    organizationId: string;
    name: string;
    description?: string | null;
    isActive?: boolean;
  }) {
    return this.prisma.qaChecklist.create({ data });
  }

  async update(
    id: string,
    data: { name?: string; description?: string | null; isActive?: boolean },
  ) {
    return this.prisma.qaChecklist.update({ where: { id }, data });
  }

  async delete(id: string) {
    return this.prisma.qaChecklist.delete({ where: { id } });
  }

  // Sections
  async findSectionById(id: string) {
    return this.prisma.qaSection.findUnique({
      where: { id },
      include: { checklist: { select: { organizationId: true } } },
    });
  }

  async countSections(checklistId: string) {
    return this.prisma.qaSection.count({ where: { checklistId } });
  }

  async createSection(data: {
    checklistId: string;
    name: string;
    order: number;
    description?: string | null;
  }) {
    return this.prisma.qaSection.create({ data });
  }

  async updateSection(id: string, data: { name?: string; description?: string | null; order?: number }) {
    return this.prisma.qaSection.update({ where: { id }, data });
  }

  async deleteSection(id: string) {
    return this.prisma.qaSection.delete({ where: { id } });
  }

  // Items
  async findItemById(id: string) {
    return this.prisma.qaItem.findUnique({
      where: { id },
      include: { section: { include: { checklist: { select: { organizationId: true } } } } },
    });
  }

  async countItems(sectionId: string) {
    return this.prisma.qaItem.count({ where: { sectionId } });
  }

  async createItem(data: {
    sectionId: string;
    name: string;
    order: number;
    description?: string | null;
    expectedBehavior?: string | null;
    callAction?: string | null;
  }) {
    return this.prisma.qaItem.create({ data });
  }

  async updateItem(
    id: string,
    data: {
      name?: string;
      description?: string | null;
      expectedBehavior?: string | null;
      callAction?: string | null;
      order?: number;
    },
  ) {
    return this.prisma.qaItem.update({ where: { id }, data });
  }

  async deleteItem(id: string) {
    return this.prisma.qaItem.delete({ where: { id } });
  }
}
