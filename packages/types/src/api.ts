import { z } from 'zod';
import type { Role, ApiProvider, ApiEnvironment, QaProviderType, QaResultStatus } from './models';

export interface ApiResponse<T> {
  data: T;
}

export interface PaginatedMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: PaginatedMeta;
}

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
export type PaginationQuery = z.infer<typeof PaginationQuerySchema>;

export interface ErrorResponse {
  statusCode: number;
  message: string | string[];
  timestamp: string;
  path: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: Role;
    organizationId: string;
  };
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
}

export interface UpdateUserStatusRequest {
  isActive: boolean;
}

export interface UpdateOrganizationRequest {
  name?: string;
  website?: string | null;
  logoUrl?: string | null;
  primaryColor?: string | null;
}

export interface CreateApiConfigurationRequest {
  provider: ApiProvider;
  environment: ApiEnvironment;
  name: string;
  baseUrl: string;
  apiKey: string;
  isActive?: boolean;
}

export interface UpdateApiConfigurationRequest {
  name?: string;
  baseUrl?: string;
  apiKey?: string;
  isActive?: boolean;
}

export interface UpdateOrganizationSlackRequest {
  slackWebhookUrl?: string | null;
}

// ─── Daily QA — Providers ─────────────────────────────────────────────────────

export interface CreateQaProviderRequest {
  name: string;
  type: QaProviderType;
  phoneNumber?: string | null;
  webhookUrl?: string | null;
  metadata?: Record<string, unknown> | null;
  apiConfigurationId?: string | null;
}

export interface UpdateQaProviderRequest {
  name?: string;
  type?: QaProviderType;
  phoneNumber?: string | null;
  webhookUrl?: string | null;
  metadata?: Record<string, unknown> | null;
  isActive?: boolean;
  apiConfigurationId?: string | null;
}

// ─── Daily QA — Checklists ────────────────────────────────────────────────────

export interface CreateQaSubCallRequest {
  name: string;
  order: number;
  action?: string | null;
  expected?: string | null;
}

export interface CreateQaItemRequest {
  name: string;
  order: number;
  description?: string | null;
  expectedBehavior?: string | null;
  callAction?: string | null;
  subCalls?: CreateQaSubCallRequest[];
}

export interface UpdateQaItemRequest {
  name?: string;
  description?: string | null;
  order?: number;
  expectedBehavior?: string | null;
  callAction?: string | null;
}

export interface CreateQaSectionRequest {
  name: string;
  order: number;
  description?: string | null;
  items?: CreateQaItemRequest[];
}

export interface UpdateQaSectionRequest {
  name?: string;
  description?: string | null;
  order?: number;
}

export interface CreateQaChecklistRequest {
  name: string;
  description?: string | null;
  sections?: CreateQaSectionRequest[];
}

export interface UpdateQaChecklistRequest {
  name?: string;
  description?: string | null;
  isActive?: boolean;
}

// ─── Daily QA — Runs ──────────────────────────────────────────────────────────

export interface CreateQaRunRequest {
  checklistId: string;
  providerId: string;
}

export interface UpdateQaRunResultRequest {
  status: QaResultStatus;
  notes?: string | null;
}
