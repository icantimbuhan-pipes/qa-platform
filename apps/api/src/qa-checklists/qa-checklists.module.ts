import { Module } from '@nestjs/common';
import { QaChecklistsController } from './qa-checklists.controller';
import { QaSectionsController } from './qa-sections.controller';
import { QaItemsController } from './qa-items.controller';
import { QaChecklistsService } from './qa-checklists.service';
import { QaChecklistsRepository } from './qa-checklists.repository';

@Module({
  controllers: [QaChecklistsController, QaSectionsController, QaItemsController],
  providers: [QaChecklistsService, QaChecklistsRepository],
  exports: [QaChecklistsRepository],
})
export class QaChecklistsModule {}
