-- CreateEnum
CREATE TYPE "ApiProvider" AS ENUM ('Telgorithm', 'Commio', 'Signalmash', 'HeavyKhomp', 'HeavyFS', 'LiteKhomp', 'LiteFS');

-- CreateEnum
CREATE TYPE "ApiEnvironment" AS ENUM ('Production', 'Staging', 'Development');

-- CreateEnum
CREATE TYPE "AuditAction" AS ENUM ('USER_LOGIN', 'USER_CREATED', 'USER_UPDATED', 'USER_DEACTIVATED', 'USER_REACTIVATED', 'ROLE_ASSIGNED', 'ROLE_REMOVED', 'ORGANIZATION_UPDATED', 'API_CONFIG_CREATED', 'API_CONFIG_UPDATED', 'API_CONFIG_DELETED');

-- AlterTable
ALTER TABLE "organizations" ADD COLUMN     "logoUrl" TEXT,
ADD COLUMN     "primaryColor" TEXT,
ADD COLUMN     "website" TEXT;

-- CreateTable
CREATE TABLE "api_configurations" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "provider" "ApiProvider" NOT NULL,
    "environment" "ApiEnvironment" NOT NULL,
    "name" TEXT NOT NULL,
    "baseUrl" TEXT NOT NULL,
    "apiKey" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "api_configurations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "actorEmail" TEXT NOT NULL,
    "action" "AuditAction" NOT NULL,
    "resourceType" TEXT,
    "resourceId" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "api_configurations_organizationId_idx" ON "api_configurations"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "api_configurations_organizationId_provider_environment_key" ON "api_configurations"("organizationId", "provider", "environment");

-- CreateIndex
CREATE INDEX "audit_logs_organizationId_createdAt_idx" ON "audit_logs"("organizationId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "audit_logs_organizationId_actorId_idx" ON "audit_logs"("organizationId", "actorId");

-- AddForeignKey
ALTER TABLE "api_configurations" ADD CONSTRAINT "api_configurations_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
