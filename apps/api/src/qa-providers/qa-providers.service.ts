import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { QaProvidersRepository } from './qa-providers.repository';
import { QaProviderResponseDto } from './dto/qa-provider-response.dto';
import type { AuthUser, QaProviderType } from '@qa/types';
import type { CreateQaProviderDto } from './dto/create-qa-provider.dto';
import type { UpdateQaProviderDto } from './dto/update-qa-provider.dto';

type RawProvider = NonNullable<Awaited<ReturnType<QaProvidersRepository['findById']>>>;

@Injectable()
export class QaProvidersService {
  constructor(private readonly repo: QaProvidersRepository) {}

  async findAll(organizationId: string): Promise<QaProviderResponseDto[]> {
    const providers = await this.repo.findAll(organizationId);
    return providers.map((p) => this.toResponse(p));
  }

  async findOne(id: string, organizationId: string): Promise<QaProviderResponseDto> {
    const provider = await this.repo.findById(id, organizationId);
    if (!provider) throw new NotFoundException('QA provider not found');
    return this.toResponse(provider);
  }

  async create(dto: CreateQaProviderDto, actor: AuthUser): Promise<QaProviderResponseDto> {
    const existing = await this.repo.findByName(actor.organizationId, dto.name);
    if (existing) {
      throw new ConflictException(`A provider named "${dto.name}" already exists`);
    }

    const provider = await this.repo.create({
      organizationId: actor.organizationId,
      name: dto.name,
      type: dto.type as QaProviderType,
      phoneNumber: dto.phoneNumber ?? null,
      webhookUrl: dto.webhookUrl ?? null,
      apiConfigurationId: dto.apiConfigurationId ?? null,
    });

    return this.toResponse(provider);
  }

  async update(
    id: string,
    dto: UpdateQaProviderDto,
    actor: AuthUser,
  ): Promise<QaProviderResponseDto> {
    const existing = await this.repo.findById(id, actor.organizationId);
    if (!existing) throw new NotFoundException('QA provider not found');

    if (dto.name && dto.name !== existing.name) {
      const nameConflict = await this.repo.findByName(actor.organizationId, dto.name);
      if (nameConflict) {
        throw new ConflictException(`A provider named "${dto.name}" already exists`);
      }
    }

    const provider = await this.repo.update(id, {
      name: dto.name,
      type: dto.type as QaProviderType | undefined,
      phoneNumber: dto.phoneNumber,
      webhookUrl: dto.webhookUrl,
      apiConfigurationId: dto.apiConfigurationId,
      isActive: dto.isActive,
    });

    return this.toResponse(provider);
  }

  async remove(id: string, actor: AuthUser): Promise<void> {
    const existing = await this.repo.findById(id, actor.organizationId);
    if (!existing) throw new NotFoundException('QA provider not found');
    await this.repo.delete(id);
  }

  private toResponse(provider: RawProvider): QaProviderResponseDto {
    const dto = new QaProviderResponseDto();
    dto.id = provider.id;
    dto.organizationId = provider.organizationId;
    dto.name = provider.name;
    dto.type = provider.type as QaProviderType;
    dto.phoneNumber = provider.phoneNumber;
    dto.webhookUrl = provider.webhookUrl;
    dto.metadata = provider.metadata as Record<string, unknown> | null;
    dto.isActive = provider.isActive;
    dto.apiConfigurationId = provider.apiConfigurationId;
    dto.createdAt = provider.createdAt;
    dto.updatedAt = provider.updatedAt;
    return dto;
  }
}
