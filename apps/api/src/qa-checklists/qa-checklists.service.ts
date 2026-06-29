import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  QaChecklistSummary,
  QaChecklistDetail,
  QaSection,
  QaItem,
} from '@qa/types';
import { QaChecklistsRepository } from './qa-checklists.repository';
import type { CreateQaChecklistDto } from './dto/create-qa-checklist.dto';
import type { UpdateQaChecklistDto } from './dto/update-qa-checklist.dto';
import type { CreateQaSectionDto } from './dto/create-qa-section.dto';
import type { UpdateQaSectionDto } from './dto/update-qa-section.dto';
import type { CreateQaItemDto } from './dto/create-qa-item.dto';
import type { UpdateQaItemDto } from './dto/update-qa-item.dto';

type RawChecklist = NonNullable<Awaited<ReturnType<QaChecklistsRepository['findById']>>>;

@Injectable()
export class QaChecklistsService {
  constructor(private readonly repo: QaChecklistsRepository) {}

  async findAll(organizationId: string): Promise<QaChecklistSummary[]> {
    const rows = await this.repo.findAll(organizationId);
    return rows.map((c) => ({
      id: c.id,
      organizationId: c.organizationId,
      name: c.name,
      description: c.description,
      isActive: c.isActive,
      sectionCount: c._count.sections,
      itemCount: c.sections.reduce((sum, s) => sum + s._count.items, 0),
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    }));
  }

  async findOne(id: string, organizationId: string): Promise<QaChecklistDetail> {
    const checklist = await this.repo.findById(id, organizationId);
    if (!checklist) throw new NotFoundException('Checklist not found');
    return this.toDetail(checklist);
  }

  async create(dto: CreateQaChecklistDto, organizationId: string): Promise<QaChecklistDetail> {
    const raw = await this.repo.create({
      organizationId,
      name: dto.name,
      description: dto.description ?? null,
      isActive: dto.isActive ?? true,
    });
    // fetch with nested shape so toDetail works
    const checklist = await this.repo.findById(raw.id, organizationId);
    return this.toDetail(checklist!);
  }

  async update(
    id: string,
    dto: UpdateQaChecklistDto,
    organizationId: string,
  ): Promise<QaChecklistDetail> {
    const existing = await this.repo.findById(id, organizationId);
    if (!existing) throw new NotFoundException('Checklist not found');

    await this.repo.update(id, {
      name: dto.name,
      description: dto.description,
      isActive: dto.isActive,
    });

    const updated = await this.repo.findById(id, organizationId);
    return this.toDetail(updated!);
  }

  async remove(id: string, organizationId: string): Promise<void> {
    const existing = await this.repo.findById(id, organizationId);
    if (!existing) throw new NotFoundException('Checklist not found');
    await this.repo.delete(id);
  }

  // ─── Sections ──────────────────────────────────────────────────────────────

  async addSection(
    checklistId: string,
    dto: CreateQaSectionDto,
    organizationId: string,
  ): Promise<QaSection> {
    const checklist = await this.repo.findById(checklistId, organizationId);
    if (!checklist) throw new NotFoundException('Checklist not found');

    const count = await this.repo.countSections(checklistId);
    const section = await this.repo.createSection({
      checklistId,
      name: dto.name,
      order: count + 1,
      description: dto.description ?? null,
    });

    return { id: section.id, checklistId: section.checklistId, name: section.name, description: section.description, order: section.order, items: [] };
  }

  async updateSection(
    sectionId: string,
    dto: UpdateQaSectionDto,
    organizationId: string,
  ): Promise<QaSection> {
    const section = await this.repo.findSectionById(sectionId);
    if (!section || section.checklist.organizationId !== organizationId) {
      throw new NotFoundException('Section not found');
    }

    const updated = await this.repo.updateSection(sectionId, {
      name: dto.name,
      description: dto.description,
      order: dto.order,
    });

    return { id: updated.id, checklistId: updated.checklistId, name: updated.name, description: updated.description, order: updated.order, items: [] };
  }

  async removeSection(sectionId: string, organizationId: string): Promise<void> {
    const section = await this.repo.findSectionById(sectionId);
    if (!section || section.checklist.organizationId !== organizationId) {
      throw new NotFoundException('Section not found');
    }
    await this.repo.deleteSection(sectionId);
  }

  // ─── Items ─────────────────────────────────────────────────────────────────

  async addItem(
    sectionId: string,
    dto: CreateQaItemDto,
    organizationId: string,
  ): Promise<QaItem> {
    const section = await this.repo.findSectionById(sectionId);
    if (!section || section.checklist.organizationId !== organizationId) {
      throw new NotFoundException('Section not found');
    }

    const count = await this.repo.countItems(sectionId);
    const item = await this.repo.createItem({
      sectionId,
      name: dto.name,
      order: count + 1,
      description: dto.description ?? null,
      expectedBehavior: dto.expectedBehavior ?? null,
      callAction: dto.callAction ?? null,
    });

    return { id: item.id, sectionId: item.sectionId, name: item.name, description: item.description, order: item.order, expectedBehavior: item.expectedBehavior, callAction: item.callAction, subCalls: [] };
  }

  async updateItem(
    itemId: string,
    dto: UpdateQaItemDto,
    organizationId: string,
  ): Promise<QaItem> {
    const item = await this.repo.findItemById(itemId);
    if (!item || item.section.checklist.organizationId !== organizationId) {
      throw new NotFoundException('Item not found');
    }

    const updated = await this.repo.updateItem(itemId, {
      name: dto.name,
      description: dto.description,
      expectedBehavior: dto.expectedBehavior,
      callAction: dto.callAction,
      order: dto.order,
    });

    return { id: updated.id, sectionId: updated.sectionId, name: updated.name, description: updated.description, order: updated.order, expectedBehavior: updated.expectedBehavior, callAction: updated.callAction, subCalls: [] };
  }

  async removeItem(itemId: string, organizationId: string): Promise<void> {
    const item = await this.repo.findItemById(itemId);
    if (!item || item.section.checklist.organizationId !== organizationId) {
      throw new NotFoundException('Item not found');
    }
    await this.repo.deleteItem(itemId);
  }

  // ─── Private ───────────────────────────────────────────────────────────────

  private toDetail(c: RawChecklist): QaChecklistDetail {
    return {
      id: c.id,
      organizationId: c.organizationId,
      name: c.name,
      description: c.description,
      isActive: c.isActive,
      sections: c.sections.map((s) => ({
        id: s.id,
        checklistId: s.checklistId,
        name: s.name,
        description: s.description,
        order: s.order,
        items: s.items.map((i) => ({
          id: i.id,
          sectionId: i.sectionId,
          name: i.name,
          description: i.description,
          order: i.order,
          expectedBehavior: i.expectedBehavior,
          callAction: i.callAction,
          subCalls: i.subCalls.map((sc) => ({
            id: sc.id,
            itemId: sc.itemId,
            name: sc.name,
            order: sc.order,
            action: sc.action,
            expected: sc.expected,
          })),
        })),
      })),
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    };
  }
}
