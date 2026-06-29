import { AuditLogsService } from './audit-logs.service';
import { AuditLogsRepository } from './audit-logs.repository';

const mockRepo = {
  create: vi.fn(),
  findMany: vi.fn(),
} satisfies Partial<AuditLogsRepository>;

describe('AuditLogsService', () => {
  let service: AuditLogsService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AuditLogsService(mockRepo as unknown as AuditLogsRepository);
  });

  describe('log', () => {
    it('delegates to repository.create', async () => {
      mockRepo.create.mockResolvedValue({});
      await service.log({
        organizationId: 'org-1',
        actorId: 'user-1',
        actorEmail: 'actor@test.com',
        action: 'USER_CREATED',
      });
      expect(mockRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'USER_CREATED' }),
      );
    });
  });

  describe('findMany', () => {
    it('returns paginated data with correct meta', async () => {
      mockRepo.findMany.mockResolvedValue({ items: [{ id: '1' }], total: 42 });
      const result = await service.findMany('org-1', 2, 10);
      expect(result.meta).toEqual({ total: 42, page: 2, limit: 10, totalPages: 5 });
      expect(result.data).toHaveLength(1);
    });

    it('passes action filter to repository', async () => {
      mockRepo.findMany.mockResolvedValue({ items: [], total: 0 });
      await service.findMany('org-1', 1, 20, 'USER_LOGIN');
      expect(mockRepo.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'USER_LOGIN' }),
      );
    });
  });
});
