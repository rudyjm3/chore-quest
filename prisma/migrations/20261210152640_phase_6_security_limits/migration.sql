-- CreateTable
CREATE TABLE "rate_limit_bucket" (
    "scope" TEXT NOT NULL,
    "keyHash" TEXT NOT NULL,
    "windowStart" TIMESTAMP(3) NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rate_limit_bucket_pkey" PRIMARY KEY ("scope","keyHash","windowStart")
);

-- CreateTable
CREATE TABLE "puzzle_attempt_throttle" (
    "id" UUID NOT NULL,
    "familyId" UUID NOT NULL,
    "childId" UUID NOT NULL,
    "puzzleId" UUID NOT NULL,
    "failedCount" INTEGER NOT NULL,
    "lastFailedAt" TIMESTAMP(3) NOT NULL,
    "nextAllowedAt" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "puzzle_attempt_throttle_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "rate_limit_bucket_expiresAt_idx" ON "rate_limit_bucket"("expiresAt");

-- CreateIndex
CREATE INDEX "puzzle_attempt_throttle_familyId_childId_idx" ON "puzzle_attempt_throttle"("familyId", "childId");

-- CreateIndex
CREATE INDEX "puzzle_attempt_throttle_lastFailedAt_idx" ON "puzzle_attempt_throttle"("lastFailedAt");

-- CreateIndex
CREATE UNIQUE INDEX "puzzle_attempt_throttle_childId_puzzleId_key" ON "puzzle_attempt_throttle"("childId", "puzzleId");

-- AddForeignKey
ALTER TABLE "puzzle_attempt_throttle" ADD CONSTRAINT "puzzle_attempt_throttle_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "family"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "puzzle_attempt_throttle" ADD CONSTRAINT "puzzle_attempt_throttle_childId_fkey" FOREIGN KEY ("childId") REFERENCES "child"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "puzzle_attempt_throttle" ADD CONSTRAINT "puzzle_attempt_throttle_puzzleId_fkey" FOREIGN KEY ("puzzleId") REFERENCES "puzzle_definition"("id") ON DELETE CASCADE ON UPDATE CASCADE;
