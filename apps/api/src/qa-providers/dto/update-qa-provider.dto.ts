import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsIn, IsOptional, IsUUID, IsUrl, IsBoolean, IsNotEmpty } from 'class-validator';

const QA_PROVIDER_TYPES = ['VoipCall', 'Sms', 'Webhook', 'Manual'] as const;

export class UpdateQaProviderDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiPropertyOptional({ enum: QA_PROVIDER_TYPES })
  @IsOptional()
  @IsIn(QA_PROVIDER_TYPES)
  type?: (typeof QA_PROVIDER_TYPES)[number];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phoneNumber?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ require_tld: false })
  webhookUrl?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  apiConfigurationId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
