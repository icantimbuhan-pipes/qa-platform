import { ApiProperty } from '@nestjs/swagger';
import type { ApiProvider, ApiEnvironment } from '@qa/types';

export class ApiConfigurationResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  organizationId!: string;

  @ApiProperty({
    enum: ['Telgorithm', 'Commio', 'Signalmash', 'HeavyKhomp', 'HeavyFS', 'LiteKhomp', 'LiteFS', 'TbiKhomp', 'TbiFS'],
  })
  provider!: ApiProvider;

  @ApiProperty({ enum: ['Production', 'Staging', 'Development'] })
  environment!: ApiEnvironment;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  baseUrl!: string;

  @ApiProperty({ description: 'Last 4 characters of the API key, prefixed with ****' })
  apiKeyPreview!: string;

  @ApiProperty()
  isActive!: boolean;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
