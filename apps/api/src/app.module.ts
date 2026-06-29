import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { RolesModule } from './roles/roles.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { ApiConfigurationsModule } from './api-configurations/api-configurations.module';
import { QaProvidersModule } from './qa-providers/qa-providers.module';
import { QaChecklistsModule } from './qa-checklists/qa-checklists.module';
import { QaRunsModule } from './qa-runs/qa-runs.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true }),
    BullModule.forRoot({
      connection: { url: process.env['REDIS_URL'] ?? 'redis://localhost:6379' },
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    OrganizationsModule,
    RolesModule,
    AuditLogsModule,
    ApiConfigurationsModule,
    QaProvidersModule,
    QaChecklistsModule,
    QaRunsModule,
  ],
})
export class AppModule {}
