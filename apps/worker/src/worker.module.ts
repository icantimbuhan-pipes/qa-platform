import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { QA_RUN_QUEUE } from '@qa/types';
import { PrismaModule } from './prisma/prisma.module';
import { QaRunProcessor } from './qa-runs/qa-run.processor';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true }),
    BullModule.forRoot({
      connection: { url: process.env['REDIS_URL'] ?? 'redis://localhost:6379' },
    }),
    BullModule.registerQueue({ name: QA_RUN_QUEUE }),
    PrismaModule,
  ],
  providers: [QaRunProcessor],
})
export class WorkerModule {}
