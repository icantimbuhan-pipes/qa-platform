import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

const QA_RUN_STATUSES = ['Pending', 'Running', 'Passed', 'Failed', 'Cancelled'] as const;

export class UpdateQaRunDto {
  @ApiPropertyOptional({ enum: QA_RUN_STATUSES })
  @IsOptional()
  @IsIn(QA_RUN_STATUSES)
  status?: (typeof QA_RUN_STATUSES)[number];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string | null;
}
