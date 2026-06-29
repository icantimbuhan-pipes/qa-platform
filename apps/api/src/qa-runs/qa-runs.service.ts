import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { QaRunStatus } from '@prisma/client';
import type { QaRun, QaRunDetail, QaRunJob } from '@qa/types';
import { QA_RUN_QUEUE } from '@qa/types';
import { QaRunsRepository } from './qa-runs.repository';
import type { CreateQaRunDto } from './dto/create-qa-run.dto';
import type { UpdateQaRunDto } from './dto/update-qa-run.dto';

type RawRunSummary = NonNullable<Awaited<ReturnType<QaRunsRepository['findAll']>>>[number];
type RawRunDetail = NonNullable<Awaited<ReturnType<QaRunsRepository['findById']>>>;

@Injectable()
export class QaRunsService {
  constructor(
    private readonly repo: QaRunsRepository,
    @InjectQueue(QA_RUN_QUEUE) private readonly queue: Queue,
  ) {}

  async findAll(organizationId: string): Promise<QaRun[]> {
    const rows = await this.repo.findAll(organizationId);
    return rows.map((r) => this.toSummary(r));
  }

  async findOne(id: string, organizationId: string): Promise<QaRunDetail> {
    const run = await this.repo.findById(id, organizationId);
    if (!run) throw new NotFoundException('Run not found');
    return this.toDetail(run);
  }

  async create(
    dto: CreateQaRunDto,
    organizationId: string,
    triggeredById: string,
  ): Promise<QaRunDetail> {
    const checklist = await this.repo.findChecklistWithItems(dto.checklistId, organizationId);
    if (!checklist) throw new NotFoundException('Checklist not found');

    const provider = await this.repo.findProviderInOrg(dto.providerId, organizationId);
    if (!provider) throw new NotFoundException('Provider not found');

    const run = await this.repo.create({
      organizationId,
      checklistId: dto.checklistId,
      providerId: dto.providerId,
      triggeredById,
    });

    const itemIds = checklist.sections.flatMap((s) => s.items.map((i) => i.id));
    if (itemIds.length > 0) {
      await this.repo.createResults(itemIds.map((itemId) => ({ runId: run.id, itemId })));
    }

    const full = await this.repo.findById(run.id, organizationId);

    await this.queue.add('process', { runId: run.id } satisfies QaRunJob);

    return this.toDetail(full!);
  }

  async update(
    id: string,
    dto: UpdateQaRunDto,
    organizationId: string,
  ): Promise<QaRunDetail> {
    const existing = await this.repo.findById(id, organizationId);
    if (!existing) throw new NotFoundException('Run not found');

    await this.repo.update(id, {
      status: dto.status as QaRunStatus | undefined,
      notes: dto.notes,
    });

    const updated = await this.repo.findById(id, organizationId);
    return this.toDetail(updated!);
  }

  // ─── Private ───────────────────────────────────────────────────────────────

  private toSummary(raw: RawRunSummary): QaRun {
    return {
      id: raw.id,
      organizationId: raw.organizationId,
      checklistId: raw.checklistId,
      checklistName: raw.checklist.name,
      providerId: raw.providerId,
      providerName: raw.provider.name,
      triggeredById: raw.triggeredById,
      triggeredByEmail: raw.triggeredBy.email,
      status: raw.status,
      startedAt: raw.startedAt,
      completedAt: raw.completedAt,
      slackSent: raw.slackSent,
      notes: raw.notes,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    };
  }

  private toDetail(raw: RawRunDetail): QaRunDetail {
    return {
      ...this.toSummary(raw),
      results: raw.results.map((r) => ({
        id: r.id,
        runId: r.runId,
        itemId: r.itemId,
        itemName: r.item.name,
        sectionName: r.item.section.name,
        sectionOrder: r.item.section.order,
        itemOrder: r.item.order,
        callAction: r.item.callAction,
        status: r.status,
        notes: r.notes,
        externalCallId: r.externalCallId,
        externalResponse: r.externalResponse as Record<string, unknown> | null,
        startedAt: r.startedAt,
        completedAt: r.completedAt,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      })),
    };
  }
}
