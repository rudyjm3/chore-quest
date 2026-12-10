-- Phase 6 security limits: invariants for the two tables added in phase_6_security_limits
-- (ADR 0024). Hand-written because Prisma Migrate does not model CHECK constraints. Both tables are
-- new and written only by the new code, so these validate immediately without a backfill.

-- A bucket exists only once a request has been counted, and its window has a positive length.
ALTER TABLE "rate_limit_bucket"
  ADD CONSTRAINT "rate_limit_bucket_count_positive_chk" CHECK ("count" >= 1);
ALTER TABLE "rate_limit_bucket"
  ADD CONSTRAINT "rate_limit_bucket_window_chk" CHECK ("expiresAt" > "windowStart");

-- A throttle row is written only on a wrong answer, and the wait never ends before that answer.
ALTER TABLE "puzzle_attempt_throttle"
  ADD CONSTRAINT "puzzle_attempt_throttle_failed_count_positive_chk" CHECK ("failedCount" >= 1);
ALTER TABLE "puzzle_attempt_throttle"
  ADD CONSTRAINT "puzzle_attempt_throttle_next_allowed_chk" CHECK ("nextAllowedAt" >= "lastFailedAt");
