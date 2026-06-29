import { z } from 'zod';

export const RoleSchema = z.enum(['Admin', 'QALead', 'User']);
export type Role = z.infer<typeof RoleSchema>;

export const ApiProviderSchema = z.enum([
  'Telgorithm',
  'Commio',
  'Signalmash',
  'HeavyKhomp',
  'HeavyFS',
  'LiteKhomp',
  'LiteFS',
  'TbiKhomp',
  'TbiFS',
]);
export type ApiProvider = z.infer<typeof ApiProviderSchema>;

export const ApiEnvironmentSchema = z.enum(['Production', 'Staging', 'Development']);
export type ApiEnvironment = z.infer<typeof ApiEnvironmentSchema>;

export const AuditActionSchema = z.enum([
  'USER_LOGIN',
  'USER_CREATED',
  'USER_UPDATED',
  'USER_DEACTIVATED',
  'USER_REACTIVATED',
  'ROLE_ASSIGNED',
  'ROLE_REMOVED',
  'ORGANIZATION_UPDATED',
  'API_CONFIG_CREATED',
  'API_CONFIG_UPDATED',
  'API_CONFIG_DELETED',
]);
export type AuditAction = z.infer<typeof AuditActionSchema>;

export const OrganizationSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(255),
  slug: z.string().min(1).max(255),
  website: z.string().nullable(),
  logoUrl: z.string().nullable(),
  primaryColor: z.string().nullable(),
  slackWebhookUrl: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type Organization = z.infer<typeof OrganizationSchema>;

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string().min(1).max(255),
  role: RoleSchema,
  isActive: z.boolean(),
  organizationId: z.string().uuid(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type User = z.infer<typeof UserSchema>;

export const ApiConfigurationSchema = z.object({
  id: z.string().uuid(),
  organizationId: z.string().uuid(),
  provider: ApiProviderSchema,
  environment: ApiEnvironmentSchema,
  name: z.string().min(1),
  baseUrl: z.string().url(),
  apiKeyPreview: z.string(),
  isActive: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type ApiConfiguration = z.infer<typeof ApiConfigurationSchema>;

export const AuditLogSchema = z.object({
  id: z.string().uuid(),
  organizationId: z.string().uuid(),
  actorId: z.string().uuid(),
  actorEmail: z.string().email(),
  action: AuditActionSchema,
  resourceType: z.string().nullable(),
  resourceId: z.string().nullable(),
  metadata: z.record(z.unknown()).nullable(),
  createdAt: z.date(),
});
export type AuditLog = z.infer<typeof AuditLogSchema>;

export interface JwtPayload {
  sub: string;
  email: string;
  orgId: string;
  role: Role;
  iat?: number;
  exp?: number;
}

export interface AuthUser {
  userId: string;
  email: string;
  organizationId: string;
  role: Role;
}

// ─── Daily QA ─────────────────────────────────────────────────────────────────

export const QaProviderTypeSchema = z.enum(['VoipCall', 'Sms', 'Webhook', 'Manual']);
export type QaProviderType = z.infer<typeof QaProviderTypeSchema>;

export const QaRunStatusSchema = z.enum(['Pending', 'Running', 'Passed', 'Failed', 'Cancelled']);
export type QaRunStatus = z.infer<typeof QaRunStatusSchema>;

export const QaResultStatusSchema = z.enum(['Pending', 'Passed', 'Failed', 'Skipped']);
export type QaResultStatus = z.infer<typeof QaResultStatusSchema>;

export const QaProviderSchema = z.object({
  id: z.string().uuid(),
  organizationId: z.string().uuid(),
  name: z.string(),
  type: QaProviderTypeSchema,
  phoneNumber: z.string().nullable(),
  webhookUrl: z.string().nullable(),
  metadata: z.record(z.unknown()).nullable(),
  isActive: z.boolean(),
  apiConfigurationId: z.string().uuid().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type QaProvider = z.infer<typeof QaProviderSchema>;

export const QaChecklistSummarySchema = z.object({
  id: z.string().uuid(),
  organizationId: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  isActive: z.boolean(),
  sectionCount: z.number().int(),
  itemCount: z.number().int(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type QaChecklistSummary = z.infer<typeof QaChecklistSummarySchema>;

export const QaSubCallSchema = z.object({
  id: z.string().uuid(),
  itemId: z.string().uuid(),
  name: z.string(),
  order: z.number().int(),
  action: z.string().nullable(),
  expected: z.string().nullable(),
});
export type QaSubCall = z.infer<typeof QaSubCallSchema>;

export const QaItemSchema = z.object({
  id: z.string().uuid(),
  sectionId: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  order: z.number().int(),
  expectedBehavior: z.string().nullable(),
  callAction: z.string().nullable(),
  subCalls: z.array(QaSubCallSchema),
});
export type QaItem = z.infer<typeof QaItemSchema>;

export const QaSectionSchema = z.object({
  id: z.string().uuid(),
  checklistId: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  order: z.number().int(),
  items: z.array(QaItemSchema),
});
export type QaSection = z.infer<typeof QaSectionSchema>;

export const QaChecklistDetailSchema = z.object({
  id: z.string().uuid(),
  organizationId: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  isActive: z.boolean(),
  sections: z.array(QaSectionSchema),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type QaChecklistDetail = z.infer<typeof QaChecklistDetailSchema>;

export const QaRunResultSchema = z.object({
  id: z.string().uuid(),
  runId: z.string().uuid(),
  itemId: z.string().uuid(),
  itemName: z.string(),
  sectionName: z.string(),
  sectionOrder: z.number().int(),
  itemOrder: z.number().int(),
  callAction: z.string().nullable(),
  status: QaResultStatusSchema,
  notes: z.string().nullable(),
  externalCallId: z.string().nullable(),
  externalResponse: z.record(z.unknown()).nullable(),
  startedAt: z.date().nullable(),
  completedAt: z.date().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type QaRunResult = z.infer<typeof QaRunResultSchema>;

export const QaRunSchema = z.object({
  id: z.string().uuid(),
  organizationId: z.string().uuid(),
  checklistId: z.string().uuid(),
  checklistName: z.string(),
  providerId: z.string().uuid(),
  providerName: z.string(),
  triggeredById: z.string().uuid(),
  triggeredByEmail: z.string(),
  status: QaRunStatusSchema,
  startedAt: z.date().nullable(),
  completedAt: z.date().nullable(),
  slackSent: z.boolean(),
  notes: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type QaRun = z.infer<typeof QaRunSchema>;

export const QaRunDetailSchema = QaRunSchema.extend({
  results: z.array(QaRunResultSchema),
});
export type QaRunDetail = z.infer<typeof QaRunDetailSchema>;

export const QA_RUN_QUEUE = 'qa-runs' as const;

export interface QaRunJob {
  runId: string;
}
