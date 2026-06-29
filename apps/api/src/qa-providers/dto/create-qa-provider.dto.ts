import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsIn, IsOptional, IsUUID, IsUrl, IsNotEmpty } from 'class-validator';

const QA_PROVIDER_TYPES = ['VoipCall', 'Sms', 'Webhook', 'Manual'] as const;

export class CreateQaProviderDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ enum: QA_PROVIDER_TYPES })
  @IsIn(QA_PROVIDER_TYPES)
  type!: (typeof QA_PROVIDER_TYPES)[number];

  @ApiPropertyOptional({ description: 'E.164 phone number for VoIP providers' })
  @IsOptional()
  @IsString()
  phoneNumber?: string | null;

  @ApiPropertyOptional({ description: 'Webhook URL for SMS/Webhook providers' })
  @IsOptional()
  @IsUrl({ require_tld: false })
  webhookUrl?: string | null;

  @ApiPropertyOptional({ description: 'Link to an existing API configuration for credentials' })
  @IsOptional()
  @IsUUID()
  apiConfigurationId?: string | null;
}
