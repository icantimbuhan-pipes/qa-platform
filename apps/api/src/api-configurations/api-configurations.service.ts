import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { ApiConfigurationsRepository } from './api-configurations.repository';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { ApiConfigurationResponseDto } from './dto/api-configuration-response.dto';
import type { AuthUser, ApiProvider, ApiEnvironment } from '@qa/types';
import type { CreateApiConfigurationDto } from './dto/create-api-configuration.dto';
import type { UpdateApiConfigurationDto } from './dto/update-api-configuration.dto';

type RawConfig = NonNullable<Awaited<ReturnType<ApiConfigurationsRepository['findById']>>>;

@Injectable()
export class ApiConfigurationsService {
  constructor(
    private readonly repo: ApiConfigurationsRepository,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async findAll(organizationId: string): Promise<ApiConfigurationResponseDto[]> {
    const configs = await this.repo.findAll(organizationId);
    return configs.map((c) => this.toResponse(c));
  }

  async findOne(id: string, organizationId: string): Promise<ApiConfigurationResponseDto> {
    const config = await this.repo.findById(id, organizationId);
    if (!config) {
      throw new NotFoundException('API configuration not found');
    }
    return this.toResponse(config);
  }

  async create(
    dto: CreateApiConfigurationDto,
    actor: AuthUser,
  ): Promise<ApiConfigurationResponseDto> {
    const existing = await this.repo.findByProviderEnvironment(
      actor.organizationId,
      dto.provider as ApiProvider,
      dto.environment as ApiEnvironment,
    );
    if (existing) {
      throw new ConflictException(
        `A configuration for ${dto.provider} / ${dto.environment} already exists`,
      );
    }

    const config = await this.repo.create({
      organizationId: actor.organizationId,
      provider: dto.provider as ApiProvider,
      environment: dto.environment as ApiEnvironment,
      name: dto.name,
      baseUrl: dto.baseUrl,
      apiKey: dto.apiKey,
      isActive: dto.isActive ?? true,
    });

    await this.auditLogsService.log({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      actorEmail: actor.email,
      action: 'API_CONFIG_CREATED',
      resourceType: 'ApiConfiguration',
      resourceId: config.id,
      metadata: { provider: dto.provider, environment: dto.environment, name: dto.name },
    });

    return this.toResponse(config);
  }

  async update(
    id: string,
    dto: UpdateApiConfigurationDto,
    actor: AuthUser,
  ): Promise<ApiConfigurationResponseDto> {
    const existing = await this.repo.findById(id, actor.organizationId);
    if (!existing) {
      throw new NotFoundException('API configuration not found');
    }

    const config = await this.repo.update(id, dto);

    await this.auditLogsService.log({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      actorEmail: actor.email,
      action: 'API_CONFIG_UPDATED',
      resourceType: 'ApiConfiguration',
      resourceId: id,
      metadata: { name: dto.name, isActive: dto.isActive, rotatedKey: !!dto.apiKey },
    });

    return this.toResponse(config);
  }

  async remove(id: string, actor: AuthUser): Promise<void> {
    const existing = await this.repo.findById(id, actor.organizationId);
    if (!existing) {
      throw new NotFoundException('API configuration not found');
    }

    await this.repo.delete(id);

    await this.auditLogsService.log({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      actorEmail: actor.email,
      action: 'API_CONFIG_DELETED',
      resourceType: 'ApiConfiguration',
      resourceId: id,
      metadata: { provider: existing.provider, environment: existing.environment },
    });
  }

  private toResponse(config: RawConfig): ApiConfigurationResponseDto {
    const dto = new ApiConfigurationResponseDto();
    dto.id = config.id;
    dto.organizationId = config.organizationId;
    dto.provider = config.provider as ApiProvider;
    dto.environment = config.environment as ApiEnvironment;
    dto.name = config.name;
    dto.baseUrl = config.baseUrl;
    dto.apiKeyPreview = `****${config.apiKey.slice(-4)}`;
    dto.isActive = config.isActive;
    dto.createdAt = config.createdAt;
    dto.updatedAt = config.updatedAt;
    return dto;
  }
}
