import { NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersRepository } from './users.repository';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import type { AuthUser } from '@qa/types';

const actor: AuthUser = {
  userId: 'actor-id',
  email: 'admin@test.com',
  organizationId: 'org-1',
  role: 'Admin',
};

const mockUser = {
  id: 'user-1',
  email: 'user@test.com',
  name: 'Test User',
  passwordHash: 'hash',
  isActive: true,
  organizationId: 'org-1',
  createdAt: new Date(),
  updatedAt: new Date(),
  userRoles: [{ role: { type: 'User' } }],
};

const mockRepo = {
  findAll: vi.fn(),
  findById: vi.fn(),
  findByEmail: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  setActive: vi.fn(),
  findRoleByType: vi.fn(),
  countUserRoles: vi.fn(),
  assignRole: vi.fn(),
  removeRole: vi.fn(),
} satisfies Partial<UsersRepository>;

const mockAudit = {
  log: vi.fn(),
} satisfies Partial<AuditLogsService>;

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new UsersService(
      mockRepo as unknown as UsersRepository,
      mockAudit as unknown as AuditLogsService,
    );
  });

  describe('findOne', () => {
    it('throws NotFoundException when user does not exist', async () => {
      mockRepo.findById.mockResolvedValue(null);
      await expect(service.findOne('missing', 'org-1')).rejects.toThrow(NotFoundException);
    });

    it('returns mapped DTO when user exists', async () => {
      mockRepo.findById.mockResolvedValue(mockUser);
      const result = await service.findOne('user-1', 'org-1');
      expect(result.email).toBe('user@test.com');
      expect(result.role).toBe('User');
    });
  });

  describe('create', () => {
    it('throws ConflictException when email exists in same org', async () => {
      mockRepo.findByEmail.mockResolvedValue({ ...mockUser, organizationId: 'org-1' });
      await expect(
        service.create({ name: 'X', email: 'user@test.com', password: 'pass1234', role: 'User' }, actor),
      ).rejects.toThrow(ConflictException);
    });

    it('creates user and logs audit event', async () => {
      mockRepo.findByEmail.mockResolvedValue(null);
      mockRepo.create.mockResolvedValue({ ...mockUser, id: 'new-user' });
      mockRepo.findRoleByType.mockResolvedValue({ id: 'role-1' });
      mockRepo.assignRole.mockResolvedValue({});
      mockRepo.findById.mockResolvedValue(mockUser);

      await service.create({ name: 'New', email: 'new@test.com', password: 'pass1234', role: 'User' }, actor);

      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'USER_CREATED' }),
      );
    });
  });

  describe('setStatus', () => {
    it('throws NotFoundException when user not found', async () => {
      mockRepo.findById.mockResolvedValue(null);
      await expect(service.setStatus('missing', false, actor)).rejects.toThrow(NotFoundException);
    });

    it('logs USER_DEACTIVATED when deactivating', async () => {
      mockRepo.findById.mockResolvedValue(mockUser);
      mockRepo.setActive.mockResolvedValue({ ...mockUser, isActive: false });
      await service.setStatus('user-1', false, actor);
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'USER_DEACTIVATED' }),
      );
    });

    it('logs USER_REACTIVATED when activating', async () => {
      mockRepo.findById.mockResolvedValue({ ...mockUser, isActive: false });
      mockRepo.setActive.mockResolvedValue(mockUser);
      await service.setStatus('user-1', true, actor);
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'USER_REACTIVATED' }),
      );
    });
  });

  describe('removeRole', () => {
    it('throws BadRequestException when removing last role', async () => {
      mockRepo.findById.mockResolvedValue(mockUser);
      mockRepo.countUserRoles.mockResolvedValue(1);
      await expect(service.removeRole('user-1', 'User', actor)).rejects.toThrow(BadRequestException);
    });
  });
});
