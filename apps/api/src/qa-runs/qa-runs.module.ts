import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { QA_RUN_QUEUE } from '@qa/types';
import { PrismaModule } from '../prisma/prisma.module';
import { QaRunsRepository } from './qa-runs.repository';
import { QaRunsService } from './qa-runs.service';
import { QaRunsController } from './qa-runs.controller';

@Module({
  imports: [
    PrismaModule,
    BullModule.registerQueue({ name: QA_RUN_QUEUE }),
  ],
  providers: [QaRunsRepository, QaRunsService],
  controllers: [QaRunsController],
})
export class QaRunsModule {}
