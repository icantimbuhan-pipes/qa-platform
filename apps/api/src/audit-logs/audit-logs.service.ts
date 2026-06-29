import { Injectable } from '@nestjs/common';
import { AuditLogsRepository } from './audit-logs.repository';
import type { AuditLog, AuditAction } from '@qa/types';
import type { CreateAuditLogParams } from './audit-logs.repository';

export interface AuditLogsPage {
  data: AuditLog[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

@Injectable()
export class AuditLogsService {
  constructor(private readonly auditLogsRepository: AuditLogsRepository) {}

  async log(params: CreateAuditLogParams): Promise<void> {
    await this.auditLogsRepository.create(params);
  }

  async findMany(
    organizationId: string,
    page: number,
    limit: number,
    action?: AuditAction,
  ): Promise<AuditLogsPage> {
    const { items, total } = await this.auditLogsRepository.findMany({
      organizationId,
      action,
      page,
      limit,
    });

    return {
      data: items as unknown as AuditLog[],
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
