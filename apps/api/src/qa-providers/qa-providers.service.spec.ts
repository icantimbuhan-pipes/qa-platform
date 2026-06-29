import { NotFoundException, ConflictException } from '@nestjs/common';
import { QaProvidersService } from './qa-providers.service';
import { QaProvidersRepository } from './qa-providers.repository';
import type { AuthUser } from '@qa/types';

const actor: AuthUser = {
  userId: 'actor-id',
  email: 'admin@test.com',
  organizationId: 'org-1',
  role: 'Admin',
};

const mockProvider = {
  id: 'prov-1',
  organizationId: 'org-1',
  name: 'Heavy Khomp',
  type: 'VoipCall' as const,
  phoneNumber: null,
  webhookUrl: null,
  metadata: null,
  isActive: true,
  apiConfigurationId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockRepo = {
  findAll: vi.fn(),
  findById: vi.fn(),
  findByName: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
} satisfies Partial<QaProvidersRepository>;

describe('QaProvidersService', () => {
  let service: QaProvidersService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new QaProvidersService(mockRepo as unknown as QaProvidersRepository);
  });

  describe('findOne', () => {
    it('throws NotFoundException when provider does not exist', async () => {
      mockRepo.findById.mockResolvedValue(null);
      await expect(service.findOne('missing', 'org-1')).rejects.toThrow(NotFoundException);
    });

    it('returns mapped response when found', async () => {
      mockRepo.findById.mockResolvedValue(mockProvider);
      const result = await service.findOne('prov-1', 'org-1');
      expect(result.name).toBe('Heavy Khomp');
      expect(result.type).toBe('VoipCall');
    });
  });

  describe('create', () => {
    it('throws ConflictException when name already exists', async () => {
      mockRepo.findByName.mockResolvedValue(mockProvider);
      await expect(
        service.create({ name: 'Heavy Khomp', type: 'VoipCall' }, actor),
      ).rejects.toThrow(ConflictException);
    });

    it('creates and returns mapped provider', async () => {
      mockRepo.findByName.mockResolvedValue(null);
      mockRepo.create.mockResolvedValue(mockProvider);
      const result = await service.create({ name: 'Heavy Khomp', type: 'VoipCall' }, actor);
      expect(result.id).toBe('prov-1');
      expect(result.isActive).toBe(true);
    });
  });

  describe('update', () => {
    it('throws NotFoundException when provider does not exist', async () => {
      mockRepo.findById.mockResolvedValue(null);
      await expect(service.update('missing', { name: 'New Name' }, actor)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws ConflictException when new name conflicts with another provider', async () => {
      mockRepo.findById.mockResolvedValue(mockProvider);
      mockRepo.findByName.mockResolvedValue({ ...mockProvider, id: 'prov-2', name: 'New Name' });
      await expect(service.update('prov-1', { name: 'New Name' }, actor)).rejects.toThrow(
        ConflictException,
      );
    });

    it('updates without name check when name is unchanged', async () => {
      mockRepo.findById.mockResolvedValue(mockProvider);
      mockRepo.update.mockResolvedValue({ ...mockProvider, isActive: false });
      const result = await service.update('prov-1', { isActive: false }, actor);
      expect(mockRepo.findByName).not.toHaveBeenCalled();
      expect(result.isActive).toBe(false);
    });
  });

  describe('remove', () => {
    it('throws NotFoundException when provider does not exist', async () => {
      mockRepo.findById.mockResolvedValue(null);
      await expect(service.remove('missing', actor)).rejects.toThrow(NotFoundException);
    });

    it('calls delete when provider exists', async () => {
      mockRepo.findById.mockResolvedValue(mockProvider);
      mockRepo.delete.mockResolvedValue(mockProvider);
      await service.remove('prov-1', actor);
      expect(mockRepo.delete).toHaveBeenCalledWith('prov-1');
    });
  });
});
