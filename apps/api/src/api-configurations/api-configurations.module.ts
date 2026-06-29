import { Module } from '@nestjs/common';
import { ApiConfigurationsController } from './api-configurations.controller';
import { ApiConfigurationsService } from './api-configurations.service';
import { ApiConfigurationsRepository } from './api-configurations.repository';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [AuditLogsModule],
  controllers: [ApiConfigurationsController],
  providers: [ApiConfigurationsService, ApiConfigurationsRepository],
})
export class ApiConfigurationsModule {}
