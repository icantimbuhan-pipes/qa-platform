import { Module } from '@nestjs/common';
import { QaProvidersController } from './qa-providers.controller';
import { QaProvidersService } from './qa-providers.service';
import { QaProvidersRepository } from './qa-providers.repository';

@Module({
  controllers: [QaProvidersController],
  providers: [QaProvidersService, QaProvidersRepository],
  exports: [QaProvidersRepository],
})
export class QaProvidersModule {}
