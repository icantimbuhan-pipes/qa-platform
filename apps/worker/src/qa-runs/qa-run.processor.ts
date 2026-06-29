import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { Prisma, QaRunStatus, QaResultStatus } from '@prisma/client';
import type { QaRunJob } from '@qa/types';
import { QA_RUN_QUEUE } from '@qa/types';
import { PrismaService } from '../prisma/prisma.service';

type ProviderInfo = {
  type: string;
  webhookUrl: string | null;
  apiConfiguration: { baseUrl: string; apiKey: string } | null;
};

@Processor(QA_RUN_QUEUE)
export class QaRunProcessor extends WorkerHost {
  private readonly logger = new Logger(QaRunProcessor.name);

  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job<QaRunJob>): Promise<void> {
    await this.processRun(job.data.runId);
  }

  async processRun(runId: string): Promise<void> {
    const run = await this.prisma.qaRun.findFirst({
      where: { id: runId },
      include: {
        provider: {
          include: {
            apiConfiguration: {
              select: { baseUrl: true, apiKey: true },
            },
          },
        },
        results: {
          orderBy: [
            { item: { section: { order: 'asc' } } },
            { item: { order: 'asc' } },
          ],
          include: { item: { select: { callAction: true } } },
        },
      },
    });

    if (!run) {
      this.logger.warn(`Run ${runId} not found — skipping`);
      return;
    }

    await this.prisma.qaRun.update({
      where: { id: runId },
      data: { status: QaRunStatus.Running, startedAt: new Date() },
    });

    for (const result of run.results) {
      const callAction = result.item.callAction;
      if (!callAction || run.provider.type === 'Manual') continue;

      try {
        const response = await this.callProvider(run.provider, callAction);
        await this.prisma.qaRunResult.update({
          where: { id: result.id },
          data: {
            status: QaResultStatus.Passed,
            externalResponse: response as Prisma.InputJsonValue,
            completedAt: new Date(),
          },
        });
      } catch (err) {
        this.logger.error(`Result ${result.id} failed: ${String(err)}`);
        await this.prisma.qaRunResult.update({
          where: { id: result.id },
          data: {
            status: QaResultStatus.Failed,
            externalResponse: { error: String(err) } as Prisma.InputJsonValue,
            completedAt: new Date(),
          },
        });
      }
    }

    const updatedResults = await this.prisma.qaRunResult.findMany({
      where: { runId },
      select: { status: true },
    });

    const hasPending = updatedResults.some((r) => r.status === QaResultStatus.Pending);
    const hasFailed = updatedResults.some((r) => r.status === QaResultStatus.Failed);

    let finalStatus: QaRunStatus;
    if (hasFailed) {
      finalStatus = QaRunStatus.Failed;
    } else if (hasPending) {
      finalStatus = QaRunStatus.Running;
    } else {
      finalStatus = QaRunStatus.Passed;
    }

    await this.prisma.qaRun.update({
      where: { id: runId },
      data: {
        status: finalStatus,
        completedAt: hasPending ? undefined : new Date(),
      },
    });
  }

  async callProvider(
    provider: ProviderInfo,
    callAction: string,
  ): Promise<Record<string, unknown>> {
    if (provider.type === 'Webhook') {
      if (!provider.webhookUrl) throw new Error('Provider has no webhookUrl');
      const res = await fetch(provider.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: callAction }),
      });
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
      return res.json() as Promise<Record<string, unknown>>;
    }

    if (!provider.apiConfiguration) {
      throw new Error(`Provider has no API configuration`);
    }
    const { baseUrl, apiKey } = provider.apiConfiguration;
    const url = baseUrl.replace(/\/$/, '') + callAction;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
    });
    if (!res.ok) throw new Error(`API call responded ${res.status}`);
    return res.json() as Promise<Record<string, unknown>>;
  }
}
