import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsUrl, IsIn, IsOptional, IsBoolean, MinLength } from 'class-validator';

const PROVIDERS = [
  'Telgorithm',
  'Commio',
  'Signalmash',
  'HeavyKhomp',
  'HeavyFS',
  'LiteKhomp',
  'LiteFS',
  'TbiKhomp',
  'TbiFS',
] as const;
const ENVIRONMENTS = ['Production', 'Staging', 'Development'] as const;

export class CreateApiConfigurationDto {
  @ApiProperty({ enum: PROVIDERS })
  @IsIn(PROVIDERS)
  provider!: (typeof PROVIDERS)[number];

  @ApiProperty({ enum: ENVIRONMENTS })
  @IsIn(ENVIRONMENTS)
  environment!: (typeof ENVIRONMENTS)[number];

  @ApiProperty()
  @IsString()
  name!: string;

  @ApiProperty()
  @IsUrl()
  baseUrl!: string;

  @ApiProperty()
  @IsString()
  @MinLength(4)
  apiKey!: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
