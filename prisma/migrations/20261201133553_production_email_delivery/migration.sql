-- Production email delivery (ADR 0023). The generated SQL was edited by hand to backfill existing
-- rows: all of them were captured by the development driver, so they count as sent once, at
-- creation.
-- The `status` and `driver` defaults are kept for rolling deploys: the previous release only had the
-- development driver and still inserts rows without these columns after this migration has run.
-- A later migration may drop both defaults once no such release can be running or rolled back to.

-- CreateEnum
CREATE TYPE "EmailOutboxStatus" AS ENUM ('PENDING', 'SENT', 'FAILED');

-- AlterTable
ALTER TABLE "email_outbox" ADD COLUMN     "attemptCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "driver" TEXT NOT NULL DEFAULT 'dev',
ADD COLUMN     "lastAttemptAt" TIMESTAMP(3),
ADD COLUMN     "lastErrorCode" TEXT,
ADD COLUMN     "providerMessageId" TEXT,
ADD COLUMN     "sentAt" TIMESTAMP(3),
ADD COLUMN     "status" "EmailOutboxStatus" NOT NULL DEFAULT 'SENT';

-- Backfill
UPDATE "email_outbox"
SET "attemptCount" = 1, "lastAttemptAt" = "createdAt", "sentAt" = "createdAt";

-- CreateIndex
CREATE INDEX "email_outbox_status_createdAt_idx" ON "email_outbox"("status", "createdAt");
