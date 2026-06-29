import { ApiProperty } from '@nestjs/swagger';
import type { QaProviderType } from '@qa/types';

export class QaProviderResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  organizationId!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty({ enum: ['VoipCall', 'Sms', 'Webhook', 'Manual'] })
  type!: QaProviderType;

  @ApiProperty({ nullable: true })
  phoneNumber!: string | null;

  @ApiProperty({ nullable: true })
  webhookUrl!: string | null;

  @ApiProperty({ nullable: true })
  metadata!: Record<string, unknown> | null;

  @ApiProperty()
  isActive!: boolean;

  @ApiProperty({ nullable: true })
  apiConfigurationId!: string | null;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
