import { NotFoundException } from '@nestjs/common';
import type { Queue } from 'bullmq';
import { QaRunsService } from './qa-runs.service';
import type { QaRunsRepository } from './qa-runs.repository';

const ORG_ID = 'org-1';
const RUN_ID = 'run-1';
const CHECKLIST_ID = 'cl-1';
const PROVIDER_ID = 'prov-1';
const USER_ID = 'user-1';

function makeRepo(): QaRunsRepository {
  return {
    findAll: vi.fn(),
    findById: vi.fn(),
    findChecklistWithItems: vi.fn(),
    findProviderInOrg: vi.fn(),
    create: vi.fn(),
    createResults: vi.fn(),
    update: vi.fn(),
  } as unknown as QaRunsRepository;
}

function makeQueue(): Queue {
  return { add: vi.fn().mockResolvedValue({}) } as unknown as Queue;
}

const baseRun = {
  id: RUN_ID,
  organizationId: ORG_ID,
  checklistId: CHECKLIST_ID,
  providerId: PROVIDER_ID,
  triggeredById: USER_ID,
  status: 'Pending' as const,
  startedAt: null,
  completedAt: null,
  slackSent: false,
  notes: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  checklist: { name: 'Daily QA' },
  provider: { name: 'Test Provider' },
  triggeredBy: { email: 'user@example.com' },
  results: [],
};

describe('QaRunsService', () => {
  let service: QaRunsService;
  let repo: ReturnType<typeof makeRepo>;
  let queue: ReturnType<typeof makeQueue>;

  beforeEach(() => {
    repo = makeRepo();
    queue = makeQueue();
    service = new QaRunsService(repo, queue);
  });

  describe('findAll', () => {
    it('returns mapped summaries', async () => {
      vi.mocked(repo.findAll).mockResolvedValue([baseRun] as never);

      const result = await service.findAll(ORG_ID);

      expect(result).toHaveLength(1);
      expect(result[0]?.checklistName).toBe('Daily QA');
      expect(result[0]?.providerName).toBe('Test Provider');
      expect(result[0]?.triggeredByEmail).toBe('user@example.com');
    });

    it('returns empty list when no runs', async () => {
      vi.mocked(repo.findAll).mockResolvedValue([]);

      const result = await service.findAll(ORG_ID);

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('throws NotFoundException when not found', async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.findOne(RUN_ID, ORG_ID)).rejects.toThrow(NotFoundException);
    });

    it('returns detail with empty results when found', async () => {
      vi.mocked(repo.findById).mockResolvedValue(baseRun as never);

      const result = await service.findOne(RUN_ID, ORG_ID);

      expect(result.id).toBe(RUN_ID);
      expect(result.results).toEqual([]);
    });

    it('maps result fields from item and section', async () => {
      const runWithResult = {
        ...baseRun,
        results: [
          {
            id: 'res-1',
            runId: RUN_ID,
            itemId: 'item-1',
            status: 'Pending' as const,
            notes: null,
            externalCallId: null,
            externalResponse: null,
            startedAt: null,
            completedAt: null,
            createdAt: new Date(),
            updatedAt: new Date(),
            item: {
              name: 'Call Test',
              order: 1,
              callAction: 'dial',
              section: { name: 'Calls', order: 1 },
            },
          },
        ],
      };
      vi.mocked(repo.findById).mockResolvedValue(runWithResult as never);

      const result = await service.findOne(RUN_ID, ORG_ID);

      expect(result.results).toHaveLength(1);
      expect(result.results[0]?.itemName).toBe('Call Test');
      expect(result.results[0]?.sectionName).toBe('Calls');
      expect(result.results[0]?.sectionOrder).toBe(1);
      expect(result.results[0]?.callAction).toBe('dial');
    });
  });

  describe('create', () => {
    it('throws NotFoundException when checklist not found', async () => {
      vi.mocked(repo.findChecklistWithItems).mockResolvedValue(null);

      await expect(
        service.create({ checklistId: CHECKLIST_ID, providerId: PROVIDER_ID }, ORG_ID, USER_ID),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws NotFoundException when provider not found', async () => {
      vi.mocked(repo.findChecklistWithItems).mockResolvedValue({
        id: CHECKLIST_ID,
        sections: [],
      } as never);
      vi.mocked(repo.findProviderInOrg).mockResolvedValue(null);

      await expect(
        service.create({ checklistId: CHECKLIST_ID, providerId: PROVIDER_ID }, ORG_ID, USER_ID),
      ).rejects.toThrow(NotFoundException);
    });

    it('creates run and seeds results for each checklist item', async () => {
      vi.mocked(repo.findChecklistWithItems).mockResolvedValue({
        id: CHECKLIST_ID,
        sections: [
          { items: [{ id: 'item-1' }, { id: 'item-2' }] },
          { items: [{ id: 'item-3' }] },
        ],
      } as never);
      vi.mocked(repo.findProviderInOrg).mockResolvedValue({ id: PROVIDER_ID } as never);
      vi.mocked(repo.create).mockResolvedValue({ id: RUN_ID } as never);
      vi.mocked(repo.createResults).mockResolvedValue({ count: 3 } as never);
      vi.mocked(repo.findById).mockResolvedValue(baseRun as never);

      await service.create({ checklistId: CHECKLIST_ID, providerId: PROVIDER_ID }, ORG_ID, USER_ID);

      expect(repo.createResults).toHaveBeenCalledWith([
        { runId: RUN_ID, itemId: 'item-1' },
        { runId: RUN_ID, itemId: 'item-2' },
        { runId: RUN_ID, itemId: 'item-3' },
      ]);
    });

    it('enqueues a job after creating the run', async () => {
      vi.mocked(repo.findChecklistWithItems).mockResolvedValue({
        id: CHECKLIST_ID,
        sections: [{ items: [{ id: 'item-1' }] }],
      } as never);
      vi.mocked(repo.findProviderInOrg).mockResolvedValue({ id: PROVIDER_ID } as never);
      vi.mocked(repo.create).mockResolvedValue({ id: RUN_ID } as never);
      vi.mocked(repo.createResults).mockResolvedValue({ count: 1 } as never);
      vi.mocked(repo.findById).mockResolvedValue(baseRun as never);

      await service.create({ checklistId: CHECKLIST_ID, providerId: PROVIDER_ID }, ORG_ID, USER_ID);

      expect(queue.add).toHaveBeenCalledWith('process', { runId: RUN_ID });
    });

    it('skips createResults when checklist has no items', async () => {
      vi.mocked(repo.findChecklistWithItems).mockResolvedValue({
        id: CHECKLIST_ID,
        sections: [],
      } as never);
      vi.mocked(repo.findProviderInOrg).mockResolvedValue({ id: PROVIDER_ID } as never);
      vi.mocked(repo.create).mockResolvedValue({ id: RUN_ID } as never);
      vi.mocked(repo.findById).mockResolvedValue(baseRun as never);

      await service.create({ checklistId: CHECKLIST_ID, providerId: PROVIDER_ID }, ORG_ID, USER_ID);

      expect(repo.createResults).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('throws NotFoundException when run not found', async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(
        service.update(RUN_ID, { status: 'Cancelled' }, ORG_ID),
      ).rejects.toThrow(NotFoundException);
    });

    it('updates and returns run detail', async () => {
      vi.mocked(repo.findById).mockResolvedValue(baseRun as never);
      vi.mocked(repo.update).mockResolvedValue({} as never);

      const result = await service.update(RUN_ID, { status: 'Cancelled' }, ORG_ID);

      expect(repo.update).toHaveBeenCalledWith(RUN_ID, { status: 'Cancelled', notes: undefined });
      expect(result.id).toBe(RUN_ID);
    });
  });
});
