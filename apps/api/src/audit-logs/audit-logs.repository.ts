import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { AuditAction } from '@qa/types';

export interface CreateAuditLogParams {
  organizationId: string;
  actorId: string;
  actorEmail: string;
  action: AuditAction;
  resourceType?: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
}

export interface FindAuditLogsParams {
  organizationId: string;
  action?: AuditAction;
  page: number;
  limit: number;
}

@Injectable()
export class AuditLogsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(params: CreateAuditLogParams) {
    return this.prisma.auditLog.create({
      data: {
        organizationId: params.organizationId,
        actorId: params.actorId,
        actorEmail: params.actorEmail,
        action: params.action,
        resourceType: params.resourceType,
        resourceId: params.resourceId,
        ...(params.metadata !== undefined
          ? { metadata: params.metadata as Prisma.InputJsonValue }
          : {}),
      },
    });
  }

  async findMany(params: FindAuditLogsParams) {
    const { organizationId, action, page, limit } = params;
    const skip = (page - 1) * limit;

    const where = {
      organizationId,
      ...(action ? { action } : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return { items, total };
  }
}
