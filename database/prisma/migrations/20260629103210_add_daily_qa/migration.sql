-- CreateEnum
CREATE TYPE "QaProviderType" AS ENUM ('VoipCall', 'Sms', 'Webhook', 'Manual');

-- CreateEnum
CREATE TYPE "QaRunStatus" AS ENUM ('Pending', 'Running', 'Passed', 'Failed', 'Cancelled');

-- CreateEnum
CREATE TYPE "QaResultStatus" AS ENUM ('Pending', 'Passed', 'Failed', 'Skipped');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ApiProvider" ADD VALUE 'TbiKhomp';
ALTER TYPE "ApiProvider" ADD VALUE 'TbiFS';

-- AlterTable
ALTER TABLE "organizations" ADD COLUMN     "slackWebhookUrl" TEXT;

-- CreateTable
CREATE TABLE "qa_providers" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "QaProviderType" NOT NULL,
    "phoneNumber" TEXT,
    "webhookUrl" TEXT,
    "metadata" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "apiConfigurationId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "qa_providers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "qa_checklists" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "qa_checklists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "qa_sections" (
    "id" TEXT NOT NULL,
    "checklistId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "order" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "qa_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "qa_items" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "order" INTEGER NOT NULL,
    "expectedBehavior" TEXT,
    "callAction" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "qa_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "qa_sub_calls" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "action" TEXT,
    "expected" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "qa_sub_calls_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "qa_runs" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "checklistId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "triggeredById" TEXT NOT NULL,
    "status" "QaRunStatus" NOT NULL DEFAULT 'Pending',
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "slackSent" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "qa_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "qa_run_results" (
    "id" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "status" "QaResultStatus" NOT NULL DEFAULT 'Pending',
    "notes" TEXT,
    "externalCallId" TEXT,
    "externalResponse" JSONB,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "qa_run_results_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "qa_providers_organizationId_idx" ON "qa_providers"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "qa_providers_organizationId_name_key" ON "qa_providers"("organizationId", "name");

-- CreateIndex
CREATE INDEX "qa_checklists_organizationId_idx" ON "qa_checklists"("organizationId");

-- CreateIndex
CREATE INDEX "qa_sections_checklistId_idx" ON "qa_sections"("checklistId");

-- CreateIndex
CREATE INDEX "qa_items_sectionId_idx" ON "qa_items"("sectionId");

-- CreateIndex
CREATE INDEX "qa_sub_calls_itemId_idx" ON "qa_sub_calls"("itemId");

-- CreateIndex
CREATE INDEX "qa_runs_organizationId_createdAt_idx" ON "qa_runs"("organizationId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "qa_runs_organizationId_status_idx" ON "qa_runs"("organizationId", "status");

-- CreateIndex
CREATE INDEX "qa_run_results_runId_idx" ON "qa_run_results"("runId");

-- CreateIndex
CREATE UNIQUE INDEX "qa_run_results_runId_itemId_key" ON "qa_run_results"("runId", "itemId");

-- AddForeignKey
ALTER TABLE "qa_providers" ADD CONSTRAINT "qa_providers_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qa_providers" ADD CONSTRAINT "qa_providers_apiConfigurationId_fkey" FOREIGN KEY ("apiConfigurationId") REFERENCES "api_configurations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qa_checklists" ADD CONSTRAINT "qa_checklists_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qa_sections" ADD CONSTRAINT "qa_sections_checklistId_fkey" FOREIGN KEY ("checklistId") REFERENCES "qa_checklists"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qa_items" ADD CONSTRAINT "qa_items_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "qa_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qa_sub_calls" ADD CONSTRAINT "qa_sub_calls_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "qa_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qa_runs" ADD CONSTRAINT "qa_runs_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qa_runs" ADD CONSTRAINT "qa_runs_checklistId_fkey" FOREIGN KEY ("checklistId") REFERENCES "qa_checklists"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qa_runs" ADD CONSTRAINT "qa_runs_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "qa_providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qa_runs" ADD CONSTRAINT "qa_runs_triggeredById_fkey" FOREIGN KEY ("triggeredById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qa_run_results" ADD CONSTRAINT "qa_run_results_runId_fkey" FOREIGN KEY ("runId") REFERENCES "qa_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qa_run_results" ADD CONSTRAINT "qa_run_results_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "qa_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
