import { Injectable, NotFoundException } from '@nestjs/common';
import { OrganizationsRepository } from './organizations.repository';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import type { Organization, AuthUser } from '@qa/types';
import type { UpdateOrganizationDto } from './dto/update-organization.dto';

@Injectable()
export class OrganizationsService {
  constructor(
    private readonly orgsRepository: OrganizationsRepository,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async findOne(id: string): Promise<Organization> {
    const org = await this.orgsRepository.findById(id);
    if (!org) {
      throw new NotFoundException('Organization not found');
    }
    return org as unknown as Organization;
  }

  async update(id: string, dto: UpdateOrganizationDto, actor: AuthUser): Promise<Organization> {
    const existing = await this.orgsRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Organization not found');
    }

    const updated = await this.orgsRepository.update(id, dto);

    await this.auditLogsService.log({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      actorEmail: actor.email,
      action: 'ORGANIZATION_UPDATED',
      resourceType: 'Organization',
      resourceId: id,
      metadata: dto as Record<string, unknown>,
    });

    return updated as unknown as Organization;
  }
}
