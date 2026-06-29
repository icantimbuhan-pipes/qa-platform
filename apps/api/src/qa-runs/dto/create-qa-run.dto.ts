import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CreateQaRunDto {
  @ApiProperty()
  @IsUUID()
  checklistId!: string;

  @ApiProperty()
  @IsUUID()
  providerId!: string;
}
