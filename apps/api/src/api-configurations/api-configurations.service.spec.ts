import { NotFoundException, ConflictException } from '@nestjs/common';
import { ApiConfigurationsService } from './api-configurations.service';
import { ApiConfigurationsRepository } from './api-configurations.repository';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import type { AuthUser } from '@qa/types';

const actor: AuthUser = {
  userId: 'actor-id',
  email: 'admin@test.com',
  organizationId: 'org-1',
  role: 'Admin',
};

const mockConfig = {
  id: 'cfg-1',
  organizationId: 'org-1',
  provider: 'Telgorithm' as const,
  environment: 'Production' as const,
  name: 'Prod Telgorithm',
  baseUrl: 'https://api.telgorithm.com',
  apiKey: 'secretkey1234',
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockRepo = {
  findAll: vi.fn(),
  findById: vi.fn(),
  findByProviderEnvironment: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
} satisfies Partial<ApiConfigurationsRepository>;

const mockAudit = { log: vi.fn() } satisfies Partial<AuditLogsService>;

describe('ApiConfigurationsService', () => {
  let service: ApiConfigurationsService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ApiConfigurationsService(
      mockRepo as unknown as ApiConfigurationsRepository,
      mockAudit as unknown as AuditLogsService,
    );
  });

  describe('findOne', () => {
    it('throws NotFoundException when config does not exist', async () => {
      mockRepo.findById.mockResolvedValue(null);
      await expect(service.findOne('missing', 'org-1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('throws ConflictException when provider+environment already exists', async () => {
      mockRepo.findByProviderEnvironment.mockResolvedValue(mockConfig);
      await expect(
        service.create(
          { provider: 'Telgorithm', environment: 'Production', name: 'Test', baseUrl: 'https://x.com', apiKey: 'key' },
          actor,
        ),
      ).rejects.toThrow(ConflictException);
    });

    it('masks apiKey in response', async () => {
      mockRepo.findByProviderEnvironment.mockResolvedValue(null);
      mockRepo.create.mockResolvedValue(mockConfig);

      const result = await service.create(
        { provider: 'Telgorithm', environment: 'Production', name: 'Test', baseUrl: 'https://x.com', apiKey: 'secretkey1234' },
        actor,
      );

      expect(result.apiKeyPreview).toBe('****1234');
      expect((result as unknown as Record<string, unknown>)['apiKey']).toBeUndefined();
    });

    it('logs API_CONFIG_CREATED', async () => {
      mockRepo.findByProviderEnvironment.mockResolvedValue(null);
      mockRepo.create.mockResolvedValue(mockConfig);

      await service.create(
        { provider: 'Telgorithm', environment: 'Production', name: 'Test', baseUrl: 'https://x.com', apiKey: 'key1234' },
        actor,
      );

      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'API_CONFIG_CREATED' }),
      );
    });
  });

  describe('remove', () => {
    it('throws NotFoundException when config does not exist', async () => {
      mockRepo.findById.mockResolvedValue(null);
      await expect(service.remove('missing', actor)).rejects.toThrow(NotFoundException);
    });

    it('logs API_CONFIG_DELETED after deletion', async () => {
      mockRepo.findById.mockResolvedValue(mockConfig);
      mockRepo.delete.mockResolvedValue(mockConfig);

      await service.remove('cfg-1', actor);

      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'API_CONFIG_DELETED' }),
      );
    });
  });
});
