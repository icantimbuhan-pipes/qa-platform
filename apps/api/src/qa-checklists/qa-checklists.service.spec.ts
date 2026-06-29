import { NotFoundException } from '@nestjs/common';
import { QaChecklistsService } from './qa-checklists.service';
import type { QaChecklistsRepository } from './qa-checklists.repository';

const ORG_ID = 'org-1';
const CHECKLIST_ID = 'cl-1';
const SECTION_ID = 'sec-1';
const ITEM_ID = 'item-1';

function makeRepo(): QaChecklistsRepository {
  return {
    findAll: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    findSectionById: vi.fn(),
    countSections: vi.fn(),
    createSection: vi.fn(),
    updateSection: vi.fn(),
    deleteSection: vi.fn(),
    findItemById: vi.fn(),
    countItems: vi.fn(),
    createItem: vi.fn(),
    updateItem: vi.fn(),
    deleteItem: vi.fn(),
  } as unknown as QaChecklistsRepository;
}

const baseChecklist = {
  id: CHECKLIST_ID,
  organizationId: ORG_ID,
  name: 'Daily QA',
  description: null,
  isActive: true,
  sections: [],
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('QaChecklistsService', () => {
  let service: QaChecklistsService;
  let repo: ReturnType<typeof makeRepo>;

  beforeEach(() => {
    repo = makeRepo();
    service = new QaChecklistsService(repo);
  });

  describe('findAll', () => {
    it('returns mapped summaries', async () => {
      vi.mocked(repo.findAll).mockResolvedValue([
        { ...baseChecklist, _count: { sections: 2 }, sections: [{ _count: { items: 3 } }, { _count: { items: 1 } }] } as never,
      ]);

      const result = await service.findAll(ORG_ID);

      expect(result).toHaveLength(1);
      expect(result[0]?.sectionCount).toBe(2);
      expect(result[0]?.itemCount).toBe(4);
    });
  });

  describe('findOne', () => {
    it('throws NotFoundException when not found', async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);
      await expect(service.findOne(CHECKLIST_ID, ORG_ID)).rejects.toThrow(NotFoundException);
    });

    it('returns detail when found', async () => {
      vi.mocked(repo.findById).mockResolvedValue(baseChecklist as never);
      const result = await service.findOne(CHECKLIST_ID, ORG_ID);
      expect(result.id).toBe(CHECKLIST_ID);
      expect(result.sections).toEqual([]);
    });
  });

  describe('create', () => {
    it('creates and returns checklist detail', async () => {
      vi.mocked(repo.create).mockResolvedValue({ id: CHECKLIST_ID } as never);
      vi.mocked(repo.findById).mockResolvedValue(baseChecklist as never);

      const result = await service.create({ name: 'Daily QA' }, ORG_ID);
      expect(result.name).toBe('Daily QA');
    });
  });

  describe('update', () => {
    it('throws NotFoundException when not found', async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);
      await expect(service.update(CHECKLIST_ID, { name: 'New' }, ORG_ID)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('throws NotFoundException when not found', async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);
      await expect(service.remove(CHECKLIST_ID, ORG_ID)).rejects.toThrow(NotFoundException);
    });

    it('calls delete when found', async () => {
      vi.mocked(repo.findById).mockResolvedValue(baseChecklist as never);
      vi.mocked(repo.delete).mockResolvedValue({} as never);
      await service.remove(CHECKLIST_ID, ORG_ID);
      expect(repo.delete).toHaveBeenCalledWith(CHECKLIST_ID);
    });
  });

  describe('addSection', () => {
    it('throws NotFoundException when checklist not found', async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);
      await expect(service.addSection(CHECKLIST_ID, { name: 'S1' }, ORG_ID)).rejects.toThrow(NotFoundException);
    });

    it('creates section with auto order', async () => {
      vi.mocked(repo.findById).mockResolvedValue(baseChecklist as never);
      vi.mocked(repo.countSections).mockResolvedValue(2);
      vi.mocked(repo.createSection).mockResolvedValue({
        id: SECTION_ID, checklistId: CHECKLIST_ID, name: 'S1', description: null, order: 3,
        createdAt: new Date(), updatedAt: new Date(),
      } as never);

      const result = await service.addSection(CHECKLIST_ID, { name: 'S1' }, ORG_ID);
      expect(repo.createSection).toHaveBeenCalledWith(expect.objectContaining({ order: 3 }));
      expect(result.order).toBe(3);
    });
  });

  describe('removeSection', () => {
    it('throws NotFoundException when section not found', async () => {
      vi.mocked(repo.findSectionById).mockResolvedValue(null);
      await expect(service.removeSection(SECTION_ID, ORG_ID)).rejects.toThrow(NotFoundException);
    });

    it('throws NotFoundException on org mismatch', async () => {
      vi.mocked(repo.findSectionById).mockResolvedValue({
        id: SECTION_ID, checklist: { organizationId: 'other-org' },
      } as never);
      await expect(service.removeSection(SECTION_ID, ORG_ID)).rejects.toThrow(NotFoundException);
    });
  });

  describe('addItem', () => {
    it('throws NotFoundException when section not found', async () => {
      vi.mocked(repo.findSectionById).mockResolvedValue(null);
      await expect(service.addItem(SECTION_ID, { name: 'I1' }, ORG_ID)).rejects.toThrow(NotFoundException);
    });
  });

  describe('removeItem', () => {
    it('throws NotFoundException when item not found', async () => {
      vi.mocked(repo.findItemById).mockResolvedValue(null);
      await expect(service.removeItem(ITEM_ID, ORG_ID)).rejects.toThrow(NotFoundException);
    });
  });
});
