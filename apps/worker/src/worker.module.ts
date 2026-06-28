import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
    }),
    BullModule.forRoot({
      connection: {
        url: process.env['REDIS_URL'] ?? 'redis://localhost:6379',
      },
    }),
  ],
})
export class WorkerModule {}
