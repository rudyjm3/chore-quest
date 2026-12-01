# Build health report — Phases 1–5

This is a chronological record. Statements inside an earlier phase describe the state at that time; the Phase 5 slice 4 section is the latest implementation snapshot. Current open work is tracked in `NEXT_STEPS.md` and `PHASE_6_SCOPE.md`.

Date: 2026-11-11 · Branch: `ccr-8753e764-e4q7i6` · Environment: Linux sandbox, Node 22.23, pnpm 10.28,
PostgreSQL 16 (local cluster), Chromium 1243 (pre-installed Playwright browser).

## What was implemented

- **Project**: Next.js 16.4.6 App Router scaffold (TypeScript strict, Tailwind 4, shadcn/ui radix-nova,
  ESLint 9, Prettier), pnpm workspace config with approved build scripts, security headers, `proxy.ts`.
- **Database**: 45 application tables + 4 Better Auth tables across 7 migrations; UUIDv7 keys; CHECK
  constraints and partial unique indexes for cross-table invariants; Prisma 7 config with driver adapter.
- **Seed**: idempotent reference seed (9 task presets, 3 routine templates, pirate adventure with 6
  chapters / 3 quests / 4 objectives / 1 puzzle / 14 items / 5 achievements); separate dev-only demo
  household seed.
- **Auth**: Better Auth (email+password) for parents with rate limits; family-managed child sessions
  (family code + scrypt PIN, lockout, HMAC token, separate cookie); parent device hand-over.
- **Authorization**: `ParentContext` / `ChildContext`, OWNER/GUARDIAN permissions, family-scope and
  child-ownership assertions, layout gates for both areas.
- **Services** (`src/server/services`): family, child, task, routine, approval, progression pipeline,
  goal, reward ledger, adventure, inventory, audit — with transactions, row locks and idempotency keys.
- **Game engine**: Zod schemas for adventure/chapter/quest/objective/puzzle/asset config; pure engine
  (eligibility, counters, unlock/completion, levels); pirate theme as data; `sequence-match` puzzle
  verifier; asset manifest with placeholder artwork.
- **UI**: parent shell (sidebar + bottom nav) with dashboard, approvals, children, tasks, routines,
  goals, rewards, settings, onboarding; child shell (pirate theme tokens) with today, goals, adventure
  map and chapter scenes (quests, reward claim, puzzle); landing, sign-in/up, child sign-in; shared
  components (status badge, progress bar, resource counter, quest/goal cards, map marker, dialog
  panel, empty/loading states, action form).
- **Tests**: 48 unit, 31 integration, 11 e2e scenarios × 2 projects (desktop + mobile).
- **Docs**: README, ARCHITECTURE, ROADMAP, AGENTS, 6 ADRs, DATABASE, TIMEZONES, CHILD_AUTHENTICATION,
  GAME_ENGINE, PIRATE_ADVENTURE, SECURITY, PRIVACY, API_CONVENTIONS, ENVIRONMENT, TESTING.
- **CI**: GitHub Actions workflow (PostgreSQL service; lint, format, schema validate, migrate deploy,
  drift check, seed ×2, typecheck, unit, integration, build, dev seed, Playwright).

## Files and modules created (summary)

| Area     | Key files                                                                                                                                                                                                                                    |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Config   | `package.json`, `pnpm-workspace.yaml`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `.prettierrc`, `components.json`, `prisma.config.ts`, `vitest*.config.ts`, `playwright.config.ts`, `.env.example`, `.github/workflows/ci.yml` |
| Database | `prisma/schema.prisma` (1,300+ lines), `prisma/migrations/0001…0007`, `prisma/seed.ts`, `prisma/seed-dev.ts`, `prisma/seed-data/task-presets.ts`                                                                                             |
| Lib      | `src/lib/{env,errors,logging}.ts`, `src/lib/db/prisma.ts`, `src/lib/auth/{auth,auth-client,session,pin,child-session,child-session-cookie}.ts`, `src/lib/validation/*`, `src/lib/utils/{dates,source-keys,index}.ts`                         |
| Server   | `src/server/policies/{context,family-access}.ts`, `src/server/services/*.service.ts` (11)                                                                                                                                                    |
| Features | `src/features/{families,tasks,routines,goals,approvals,rewards,adventures}/actions.ts` + pure logic + components                                                                                                                             |
| Game     | `src/game/schemas/*`, `src/game/engine/*`, `src/game/puzzles/*`, `src/game/chapters/loader.ts`, `src/game/themes/pirate/*`                                                                                                                   |
| App      | `src/app/{page,layout}.tsx`, `(auth)`, `(parent)/parent/*` (8 pages), `(onboarding)`, `(child)/child/*` (4 pages), `(child-public)`, `api/auth`, `api/health`, `src/proxy.ts`                                                                |
| UI       | `src/components/ui/*` (shadcn), `src/components/layout/*`, `src/components/shared/*`                                                                                                                                                         |
| Tests    | `tests/unit/*` (7 files), `tests/integration/*` (5 files), `tests/e2e/smoke.spec.ts`, `tests/helpers/*`                                                                                                                                      |

## Database tables and migrations

See `docs/database/DATABASE.md` for the full list. Migrations were created with `prisma migrate dev`
against the local `chore_quests_dev` database, re-applied from scratch with `prisma migrate deploy` on
`chore_quests_test` by the integration suite, and verified drift-free with
`prisma migrate diff --from-config-datasource --to-schema` (output: "No difference detected").

## Dependency versions (installed)

next 16.4.6 · react / react-dom 19.3.0 · typescript 5.9.3 · tailwindcss 4.3.3 · shadcn 4.23.0 ·
radix-ui 1.8.1 · prisma / @prisma/client / @prisma/adapter-pg 7.10.1 (pinned) · pg 8.23.1 ·
better-auth 1.7.19 · zod 4.6.7 · zustand 5.1.0 · vitest 5.1.0 · vite 8.3.7 · @playwright/test 1.65.0 ·
eslint 9.39.5 · eslint-config-next 16.4.6 · prettier 3.9.10 · tsx 4.23.15 · dotenv 18.0.10.

Deliberate pins and reasons: ADR 0002 (Prisma 7 vs 8 RC / Better Auth), README version notes
(TypeScript 5.9 vs 7, ESLint 9 vs 10).

## Commands executed (all succeeded unless noted)

```
pnpm dlx create-next-app@16.4.6 … --use-pnpm
pnpm add / pnpm add -D …            (see package.json)
pnpm dlx shadcn@latest init -d --base radix … button card badge dialog progress input label separator skeleton sonner sheet
pnpm dlx auth@latest generate --config src/lib/auth/auth.ts --output prisma/schema.prisma
pnpm prisma validate / format / generate
pnpm prisma migrate dev --name auth_families | tasks_routines | approvals_activity_completions | goals | rewards_achievements | adventures_inventory
pnpm prisma migrate dev --create-only --name integrity_constraints   (hand-written SQL) → migrate dev
pnpm prisma migrate status            → 7 migrations, up to date
pnpm prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code → no difference
pnpm db:seed (×2)                      → counts unchanged on second run (idempotent)
pnpm db:seed:dev                       → demo family created
pnpm lint · pnpm format · pnpm typecheck
pnpm test · pnpm test:integration
pnpm build                             → 20 routes compiled
pnpm test:e2e (PW_CHROMIUM_PATH=/opt/pw-browsers/chromium)
```

## Test results

| Suite                                                                                                        | Result                                                       |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| Unit (`pnpm test`)                                                                                           | 48 passed / 48 (7 files)                                     |
| Integration (`pnpm test:integration`)                                                                        | 31 passed / 31 (5 files) on PostgreSQL 16                    |
| End-to-end (`pnpm test:e2e`)                                                                                 | 22 passed / 22 (11 scenarios × chromium + Pixel 7 emulation) |
| Lint / format / typecheck / schema validate / production build                                               | pass                                                         |
| Fresh clone following the README (install, migrate deploy, seed ×2, dev seed, `pnpm check`)                  | pass                                                         |
| Development server: landing, health and sign-in pages return 200; `/parent` and `/child` redirect to sign-in | pass                                                         |

A first fresh-clone run exposed a setup bug: the git-ignored Prisma client was never generated, so
`pnpm db:seed` failed on a clean checkout. A `postinstall` that runs `prisma generate` fixed it, and a
second fresh clone passed every step above.

Edge cases verified by integration tests: approve same chore twice; four concurrent approvals; child
submits an already-approved occurrence; reject → resubmit → approve; one chore qualifying for multiple
goals; two same-day chores during a streak; weekly goal across a timezone boundary with recurrence
roll-over; chapter reward claimed multiple times (in parallel); cross-family access attempts; recurring
task edited after earlier occurrences were completed; transaction rollback; constraint violations.

## Security considerations

Implemented controls and deferred items are listed in `docs/development/SECURITY.md`; child-data
handling and the legal review still required are in `docs/development/PRIVACY.md`. Highlights: separate
parent/child session systems, server-side authorization on every action, DB-enforced idempotency,
audit log, no secrets in the repo (`.env` ignored, `.env.example` only), security headers. Not yet
done: CSP, edge rate limiting for child sign-in, email verification/reset, dependency scanning.

## Known limitations

- Occurrences/runs are materialized lazily on page load for a 7-day window (no scheduled job yet).
- Goal expiry and streak recomputation jobs do not exist; streaks are computed in processing order.
- Reward redemption, guardian invitations, task editing/archiving and routine step editing exist as
  services but have no UI yet.
- Email verification and password reset are disabled until an email provider is chosen.
- All artwork is flat-colour placeholder SVG; scenes are hotspot labels, not illustrated interactions.
- Chapters 3–6 are placeholders with unlock rules only.
- Zustand is installed but unused (reserved for Phase 4 scene state).
- Better Auth's built-in rate limiter is in-memory; multi-instance deployments need a shared store.
- Cache Components / PPR intentionally disabled (ADR 0003).

## Deferred work

See `ROADMAP.md` phases 2–6. Nearest items: scheduled jobs (materialization, pipeline retry, goal
expiry), guardian invitations + email provider, reward catalogue UI, activity history pages,
production artwork via the asset manifest, CSP and edge rate limiting.

## Recommended next milestone

**Phase 2 — Family Management**, starting with the scheduled job for occurrence/run materialization and
pipeline retries (removes the lazy generation from page loads), then guardian invitations with an email
provider (unblocks verification/reset), then task/assignment editing and activity history pages.

---

# Phase 2 — Family management

Date: 2026-11-12 · Branch: `ccr-f392bd97-a14y3m` · Same environment as Phase 1 (Node 22, pnpm 10.28, PostgreSQL 16).

## What changed

1. **Scheduled jobs**: `GET /api/cron/maintenance` (Vercel Cron, hourly, `vercel.json`) behind `CRON_SECRET` (constant-time Bearer check,
   503 when unset). `maintenance.service` materializes 7 household-local days of occurrences and runs per family, expires past-due goal
   assignments, retries `PENDING`/`FAILED` completions and prunes dev mail. Everything is idempotent and family-scoped; one failing family does
   not stop the rest. Pages now only create _today's_ rows. ADR 0007.
2. **Task library and assignments**: edit/archive/restore tasks, preset browser grouped by category, edit assignment schedule, points, due time,
   end date, approval; pause/resume/archive. Generated occurrences are never rewritten (tested). Audit entries added.
3. **Child profiles**: fixed 12-avatar set (no uploads), archive/restore UI, PIN reset with confirmation that also revokes the child's sessions
   and unlocks them, OWNER-only family code rotation. No new child data. **Bug fixed**: the generators ignored child status, so archived
   children kept receiving occurrences/runs (regression test fails on the old code).
4. **Routines**: reorder steps (two-phase update under the unique index), optional steps (at least one required), edit/archive/restore, assignment
   editing, completion windows (`windowStart`/`windowEnd`, household time, overnight and DST aware) enforced in `completeRoutineStep`.
5. **Activity history**: keyset-paginated parent page (child + date-range filter) and child "my history"; page size clamped at 50; tampered cursors
   fall back to the first page; child id always comes from the session.
6. **Guardian invitations and auth emails**: `EmailSender` interface with a development driver (stores in `email_outbox`, logs only the kind),
   Better Auth email verification (required by default) and password reset, invitations with hashed single-use tokens, 7-day expiry, email
   binding, row-locked accept, OWNER-only invite/list/revoke/remove, audit entries. ADR 0008, `docs/development/EMAIL.md`.
7. Housekeeping: CI action bumps (`checkout`, `setup-node`, `pnpm/action-setup` → v5, Node 24 runtimes), new env vars wired everywhere
   (`CRON_SECRET`, `EMAIL_DRIVER`, `REQUIRE_EMAIL_VERIFICATION`), `seed-dev` marks the demo parent as verified.

## Database

Two migrations: `family_invitations_email_outbox` (tables `family_invitation`, `email_outbox`) and the hand-written
`family_invitation_constraints` (guardian-only CHECK, single-outcome CHECK, accepted-has-user CHECK, partial unique index for one open invite per
family+email), each with a violating test in `schema-integrity.test.ts`. Drift check: "No difference detected".

## Test counts

| Suite       | Phase 1 | Phase 2 | Notes                                                                                                 |
| ----------- | ------- | ------- | ----------------------------------------------------------------------------------------------------- |
| Unit        | 48      | 66      | window logic, cursor, schema refinements, cron route auth                                             |
| Integration | 31      | 71      | +maintenance, task/child/routine management, history, invitations, 4 new constraint tests             |
| E2E         | 22      | 45      | 41 run + 4 auth-flow scenarios skipped on the mobile project (rate-limited endpoints; run on desktop) |

`pnpm check`, `pnpm format:check` and `pnpm test:e2e` all pass, also from a fresh clone following the README.

## Known limitations

- **No real email provider.** Verification, reset and invitation mail is captured, not delivered (by design: nothing paid was signed up for).
  Deployments without a provider must set `REQUIRE_EMAIL_VERIFICATION=false`; owners can share the one-time invite link by hand.
- Adding/removing steps of an _existing_ routine is not supported (reorder/optional/rename are). Step-progress rows are per run, so it needs a
  reconciliation design.
- Editing an assignment affects only occurrences generated afterwards. A future occurrence already materialized for a day that the new schedule
  no longer includes stays on the calendar until completed or skipped (deliberate: no rewriting of generated rows).
- The cron job is hourly; a brand-new assignment's future days appear on the next run (today appears immediately via the page safety net).
- Invitation links use `NEXT_PUBLIC_APP_URL`, which Next inlines at build time; set it correctly for the build.
- `email_outbox` stores live links when the dev driver is used in production; the viewer is disabled there and rows expire after 7 days.
- The parent bottom navigation now has 9 items; how it fits on very small phones was not visually checked.
- Still deferred from the Phase 2 wish-list: parent "sign out everywhere", per-child due times beyond a per-assignment time.

---

# Phase 3 — Goals and rewards

Date: 2026-11-13 · Branch: `ccr-78ac4d38-2v7h9a` · Same environment (Node 22, pnpm 10.28, PostgreSQL 16).

## What changed

1. **Goal management** (`goal.service`, `/parent/goals`): edit a goal (title, description, target, reward), archive/restore, edit a child's
   assignment (dates for one-off goals, per-assignment target override). Reset rules and the interaction with the Phase 2 expiry job are
   written down in `docs/gameplay/GOALS.md` and tested (a weekly goal whose week EXPIRED still rolls forward; extending an expired
   assignment reactivates it). `repairGoalAssignment`/`repairGoalProgress` rebuild the cached counters from `goal_contribution` with the
   pure `recomputeProgress`; tests corrupt the counters and prove the repair restores them (count and streak goals), is idempotent and
   completes-and-pays at most once. Lowering a target below progress completes the assignment once.
2. **Approvals**: `bulkApprove` (≤ 50 items, each through the single-item path in its own transaction, audited per item, partial failures
   reported per item, safe to re-send); parent note on approve/reject now stored (`parent_review.note`, new `routine_run.reviewNote`) and
   shown to the child on Today; in-app notifications (`notification` table, ADR 0009) for new submissions (all OWNER/GUARDIAN), approved /
   sent back (child) and reward requested / answered, with unread badges, cursor pagination and mark-read. **Photos on submissions were
   deferred**: `docs/development/PRIVACY.md` now records why (children's images need a documented privacy review first).
3. **Rewards**: parent catalogue (create, edit, archive/restore, price, optional stock), child reward shop, parent resolve flow with note.
   Behaviour change (ADR 0010): points and stock are **reserved when the child asks** and refunded on denial; `resolveRedemption` now
   re-reads the redemption under the lock (the Phase 1 version checked status before locking). Repeating the same decision is a no-op.
4. **Achievements gallery** (`/child/achievements`): locked badges show a theme-supplied `hint` (new `achievement_definition.hint`,
   optional in the theme schema); the description and criteria never reach the client until earned.
5. **Audit log view** (`/parent/audit`): cursor-paginated, filter by action prefix and local date range, OWNER/GUARDIAN only, one-line
   summaries from a pure template table; raw metadata is never returned (tested with a canary field).
6. **Carry-over done**: parent "sign out everywhere" (`/parent/settings`). Making it testable exposed that Better Auth's 5-minute cookie
   cache kept a revoked session alive on other devices, so `getParentSession` now reads with `disableCookieCache` (one extra indexed
   lookup per parent request).
7. Mobile parent navigation: the bottom bar showed only the first five links, leaving Goals, Rewards, History, Inbox, Log and Settings
   unreachable on a phone. It now shows four links plus a "More" menu (exercised by the mobile e2e project).

## Database

Four migrations: `phase3_notifications_reward_stock_hints` (generated), `phase3_constraints` (hand-written: one notification recipient,
`stock >= 0`, refund-needs-debit), `routine_run_review_note`, `goal_assignment_target_override` (column + CHECK). Every constraint has a
violating test (`schema-integrity.test.ts` and the feature tests). New household table `notification` has `familyId`, cascade and an index
starting with `familyId`.

## Test counts

| Suite       | Phase 2 | Phase 3 | Notes                                                                                                                                        |
| ----------- | ------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit        | 66      | 75      | `recomputeProgress`, audit summaries                                                                                                         |
| Integration | 71      | 114     | goal management/repair, redemptions (raced), notifications, bulk approve, audit, achievements, 3 constraint tests                            |
| E2E         | 45      | 57      | 49 run + 8 skipped on the mobile project by design (mutating or rate-limited flows run once, on desktop); +sign-out-everywhere in auth-flows |

`pnpm check`, `pnpm format:check` and `pnpm test:e2e` pass. Race tests loop six rounds; removing the child/reward locks makes the
single-balance race test fail (checked by mutation).

## Known limitations

- **Left out: real email provider.** It needs a provider account and API key; nothing was signed up for. Mail is still captured by the dev
  driver (`docs/development/EMAIL.md`).
- **Left out: adding/removing steps of an existing routine.** Needs an ADR for reconciling existing runs' `routine_step_progress` rows first.
- **Photos on submissions** are deferred pending a privacy review (see above).
- Notifications are pull-only (visible on the next page load); there is no email/push and no retention job for old rows.
- A child cannot cancel their own reward request; a parent declining is the way back.
- Editing the target of a goal never rewrites history: `COMPLETED`/`EXPIRED` assignments keep their result.
- A goal's type, recurrence and filters cannot be edited after creation (archive and recreate), to avoid reinterpreting history.
- Audit rows written before Phase 3 for approve/reject carry only the fields they always had; unknown future actions render as their
  humanised key.
- "Sign out everywhere" does not write an audit entry (the revocation happens inside Better Auth's endpoint).
- The audit and notification pages show UTC timestamps; household-local formatting is not done.

## Phase 3 follow-ups and Phase 4 start

**What changed**

- Routines: steps can be added to and removed from an existing routine. Steps are retired (`routine_step.retiredAt`), never deleted; unfinished runs from today on are reconciled; submitted and approved runs are untouched (ADR 0011, migration `routine_step_retire` with partial unique indexes).
- Rewards: a child can cancel their own `REQUESTED` redemption (refund, stock, parent notification, audit; lock order child → reward).
- Audit and notification pages show household-local times (`formatLocalDateTime`).
- Maintenance job prunes notifications (read > 90 d, unread > 180 d, bounded batches); migration adds `notification.createdAt` index.
- Child supply shop (`/child/supplies`) and treasure chest (`/child/inventory`); child nav gained a "More" menu. `purchaseItem` now enforces unlock requirements and family scope on the server (ADR 0012).
- Photo privacy review drafted (`docs/development/PHOTO_REVIEW.md`, proposed, not approved).

**Test counts** (`pnpm check`): unit 84, integration 160 (Phase 3: 75 / 114). E2E 51 passed, 10 skipped on the mobile project by design (new: routine step add/remove, supply shop purchase).

**Known limitations / left out**

- Photos on submissions: nothing built; the owner must approve `PHOTO_REVIEW.md` first.
- Real email provider: out of scope for this work.
- `NOTIFICATION_RETENTION_DAYS` override not added (would need the full env-var checklist); windows are constants.
- B3 not built: quest board, crew camp, lighthouse, hidden cove and Pip dialogue are a design note in `docs/gameplay/PIRATE_ADVENTURE.md`.
- Removing a step from a run that is still untouched leaves it open; a step added after a run was submitted applies only from the next unfinished run.
- The "fresh clone into a scratch directory following the README" step was not done in this session.

Everything left out is tracked in [`docs/NEXT_STEPS.md`](NEXT_STEPS.md).

## Home Port slice (Phase 4)

**Part 0 — verification**

- Full e2e on current `main` before any change: **51 passed, 10 skipped** (mobile project, by design). Nothing failed, nothing needed fixing.
- Fresh clone into a scratch directory with its own databases (`fresh_dev`, `fresh_test`), following the README: install, `cp .env.example .env`, migrate deploy, seed, seed:dev, lint, typecheck, schema validate, unit (84), integration (160), build and e2e (51 passed, 10 skipped) all passed. The only defect found was documentation: the README intro still described a "Phase 1 foundation"; it now describes the current app. The README setup steps themselves worked unchanged.

**What changed**

- ADR 0013 (equipped cosmetics in adventure state) and ADR 0014 (hidden cove reward), each committed before its implementation.
- Home Port hub `/child/port` (Pip's line, links), reachable from the child "More" menu.
- **Quest board** `/child/port/quest-board`: read-only; active quests of reached chapters (completed ones too, while optional quests stay open) with objectives, progress and a reward preview, all from `getAdventureState` (which now also returns quest rewards). No new tables.
- **Crew camp** `/child/port/crew-camp`: `equipCosmetic` locks the child row, re-reads progress, checks ownership and `config.slot`, and writes `{ equipped }` into `child_adventure_progress.state` (Zod schema in `src/game/schemas/adventure-state.ts`). Never read for rewards; no animation state persisted.
- **Lighthouse** `/child/port/lighthouse` and **Pip dialogue**: static theme-authored text (`chapterConfig.hint`, `src/game/themes/pirate/dialogue.ts`) chosen by pure functions in `src/game/engine`.
- **Hidden cove** `/child/port/hidden-cove`: `visitLocation` grants a one-time `cove-pearl` through `grantItem` with a per-child, per-place `sourceKey`, gated on holding a `map-fragment`. Migration `20261113120000_inventory_source_location_reward` adds the enum value `LOCATION_REWARD` only.
- Placeholder artwork for the new item goes through the asset manifest (`item.cove-pearl`).

**Test counts** (`pnpm check`): unit **102** (was 84), integration **183** (was 160). E2E **54 passed, 11 skipped** on mobile by design (was 51 / 10; new spec `phase4-port.spec.ts`). `pnpm format:check` clean; no schema drift against the migrations.

**Concurrency verification**: the crew-camp looped race and its lock-holding test fail with `lockChildRow` removed and pass with it. For the cove, the looped race (5 parallel visits × 8 rounds) fails without the lock (unique-constraint error on `sourceKey`); the lock-holding test passes either way because the child foreign-key check already blocks on the held row, so it is not claimed as proof.

**Known limitations / left out**

- The lighthouse is repeatable; the design note's "once per day" would need a small state key (not built).
- Quest descriptions are always visible instead of on tap; the crew camp is a list, not a dressed-up ship scene.
- E2E does not drive the cove's "available" path (Ava lacks a map fragment in the demo data); that path is covered by integration tests.
- Parrot Island feather grove, richer compass-puzzle UI, Zustand scene state/animations/sound toggle and lazy-loaded chapter bundles are still open (Phase 4 remainder).
- Out of scope by instruction and untouched: real email provider, photos on submissions (no uploads, storage or image field), `NOTIFICATION_RETENTION_DAYS` override.

Everything left out is tracked in [`docs/NEXT_STEPS.md`](NEXT_STEPS.md).

## Parrot Island slice (Phase 4)

**What changed**

- ADRs 0015 (location pages, client-safe puzzle view), 0016 (client-only scene state, sound) and 0017 (lighthouse once per day), each committed before its implementation.
- **Feather grove and compass shrine** at `/child/adventure/[chapterKey]/[locationKey]`; scene labels that have a page are now links (≥44px). The grove shows this child's feather slots plus the quest card; the shrine says what to finish first, then shows the puzzle. No new tables.
- **Puzzle screen**: undo, clear, numbered picks, `aria-live` messages, vague server verdict (never which symbols were right), picks kept after a wrong attempt. `PuzzleVerifier.toClientView` and `getPuzzleForChild` mean only `symbols` and `hint` reach the browser; verifier feedback is now theme-neutral.
- **Scene state**: in-memory Zustand store, CSS/SVG feedback dial (spin/wobble), reduced-motion aware, sound toggle off by default with a synthesised chime (no audio files); only the sound preference is stored, in `localStorage` inside try/catch.
- **Lighthouse once per day**: `lighthouse.lastLookDate` in the adventure state (household-local day), written by `lookOutFromLighthouse` under the child lock; the hint shows after the day's look.
- `getAdventureState` objectives gained `puzzleKey` and `available` (display hints only; the server re-checks the gate).

**Test counts** (`pnpm check`): unit **116** (was 102), integration **195** (was 183). E2E **57 passed, 12 skipped** (mobile, by design; was 54 / 11) with new `phase4-parrot.spec.ts`. `pnpm format:check` clean; no schema drift (no migration in this slice).

**Concurrency verification**: the lighthouse looped race (5 parallel looks × 8) and the look-versus-equip race (15 rounds) both fail with `lockChildRow` removed from `lookOutFromLighthouse` and pass with it.

**Issues met**: a stale `next start` left on port 3100 by earlier runs hung and made a whole e2e run time out; killing it and starting a fresh server fixed it (not a code defect). A bobbing scene link made Playwright's click wait forever (unstable target); the bob moved to a decorative inner span so the touch target stays still.

**Known limitations / left out**

- Quest detail on tap and a visual crew-camp scene (scope item 4) were not built.
- Lazy-loaded chapter bundles and image optimization (item 5) were not started; no before/after numbers.
- Failed puzzle attempts are unlimited (one row each); not a boundary for a game reward (ADR 0015).
- The sound preference is per device; the chime is synthesised, real audio would need an additive manifest type.
- Out of scope and untouched: real email provider, photos on submissions, `NOTIFICATION_RETENTION_DAYS`.

Everything left out is tracked in [`docs/NEXT_STEPS.md`](NEXT_STEPS.md).

## Home Port polish slice (Phase 4)

**What changed**

- ADR 0018 (quest detail dialog, crew-camp scene driven by theme anchors, plus a measured amendment), committed before its implementation.
- **Quest detail on tap**: each quest card on `/child/port/quest-board` has a "Quest details" button (≥44px) that opens a Radix dialog with the
  description, every step with progress, the reward and the location the quest belongs to (linked when that location has a page). Data is what the
  board page already loaded for the signed-in child (`getAdventureState`); no new table, action or write. Escape closes it and focus returns to the button.
- **Crew-camp ship scene**: `/child/port/crew-camp` shows the ship with the equipped item in each slot (head, sail, deck) above the unchanged picker.
  Slot anchors are theme data (`src/game/themes/pirate/camp.ts`, `getCrewCampScene`), art goes through the manifest (four new placeholder items, one
  new SVG each), the scene component is theme-neutral and read-only; `equipCosmetic` is untouched. The ship sways on a decorative inner element and the
  animation is off under `prefers-reduced-motion`.
- **Bundle pass**: see numbers below. Only the quest detail dialog is code-split.

**Test counts** (`pnpm check`): unit **124** (was 116), integration **196** (was 195). E2E **57 passed, 12 skipped** (mobile, by design; unchanged, the new checks extend `phase4-port.spec.ts`). `pnpm format:check` clean; no schema drift (no migration). E2E `phase4-port.spec.ts` now also covers the quest detail (open, steps, reward, ≥44px, Escape,
focus return) and the ship scene (hat shown after wearing, cleared after taking it off).

**Measurements** (production build, headless Chromium at 390px, cold cache per page, gzip transfer size of `Script` requests; each row is one load):

| Page                                            | Before (main) | Dialog loaded eagerly | Dialog lazy (kept) |
| ----------------------------------------------- | ------------: | --------------------: | -----------------: |
| `/child`                                        |      170.0 KB |              170.1 KB |           170.1 KB |
| `/child/adventure` (map)                        |      173.7 KB |              173.7 KB |           173.7 KB |
| `/child/adventure/home-port`                    |      177.5 KB |              177.6 KB |           177.6 KB |
| `/child/adventure/parrot-island`                |      177.5 KB |              177.6 KB |           177.6 KB |
| `/child/adventure/parrot-island/compass-shrine` |      171.9 KB |              172.0 KB |           172.0 KB |
| `/child/port/quest-board`                       |      168.1 KB |              182.8 KB |       **164.5 KB** |
| `/child/port/crew-camp`                         |      173.7 KB |              173.7 KB |           173.7 KB |

- The eager dialog cost the quest board +14.7 KB, so it was split out; the lazy version is 18.3 KB below the eager one and 3.6 KB below the old board.
  The cost moves to the first tap (one small chunk, not timed separately).
- **Not changed, on purpose:** chapter pages are 170–178 KB, almost all the shared framework/app bundle; the shrine page adds ~2 KB over `/child`, so splitting
  chapter code would save nothing measurable. Images are placeholder SVGs of ~0.5–1 KB (`next/image` does not optimize SVG and should not); the map page loads
  one image of 987 bytes and the crew camp one of 982 bytes. Real artwork should be re-measured when it lands. (`next build` in Next 16 prints no per-route sizes,
  so the numbers come from the browser; the script is a throwaway and not committed.)
- LCP and server timing were not measured; only transferred JS and image bytes were.

**Known limitations / left out**

- **Puzzle attempt limits (scope item 2): not built, deliberately.** The only puzzle is a four-symbol game puzzle with a cosmetic-grade reward and a lockout would
  punish young children for guessing; the unbounded attempt rows are real but better handled with edge rate limiting (Phase 6) or when Phase 5 puzzles have bigger answer
  spaces. Reasoning and the intended design are in `docs/NEXT_STEPS.md` item 3.
- Quest detail is a dialog, not a route, so it cannot be deep-linked (ADR 0018).
- Slot anchors are hand-placed for the placeholder ship and will need retuning with real art.
- E2E dialog target sizes are checked on the desktop project only (the mutating flow is desktop-only by design); the CSS is viewport-independent (`min-h-11`).
- A first run of the e2e caught the Close button at 42.3px: the dialog was measured mid zoom-in animation (scaled). The test now waits for the animation to finish; the button is `min-h-11`.
- Out of scope and untouched: real email provider, photos on submissions, `NOTIFICATION_RETENTION_DAYS`, Phase 5 chapters.

Everything left out is tracked in [`docs/NEXT_STEPS.md`](NEXT_STEPS.md).

## Phase 5, slice 1: Shipwreck Cove

**What changed**

- ADR 0019 (committed before any implementation): the ship gate and grandfathering, the `pair-match` puzzle type, item-hold gating without consuming items, the idempotent ensure step.
- **Chapter 3 is playable** (placeholder art): needs Parrot Island completed and one `ship-explorer`; the map's locked screen names the missing ship ("Need Explorer Ship") and the chapter hint was rewritten to match. Main quest `salvage-the-wreck` (4 planks from any chore, 3 rope coils from hygiene/school/pet-care chores, repair the ship), side quest `tide-pool-treasures`, locations Salvage Yard, Tide Pools, The Wreck and a lagoon, two new items and three manifest entries with SVG placeholders.
- **`pair-match` puzzle** (`src/game/puzzles/pair-match.ts`): five parts to five tools (120 answers), `toClientView` without the answer, vague feedback, config validation that also rejects a part order that would line up with the sorted tool list. One unit test caught exactly that leak in the first draft of the pirate data (the answer was alphabetical), so the check was added to `parseConfig` and the parts were reordered.
- **Item-hold gating:** new `requiresItemQuantity` location key (default 1). `submitPuzzleAnswer` re-checks it on the server under the child lock and writes no attempt row when it fails; `visitLocation` uses the same quantity; salvage is never consumed and no debit path was added.
- **Purchases unlock chapters:** `purchaseItem` now re-evaluates unlocks in its own transaction. The unlock/activation code moved to `chapter-unlock.service.ts` so `inventory.service` can call it without a circular import (no behaviour change for the old callers).
- **Ensure step** (`ensureChapterProgress`): creates missing quest/objective progress rows for chapters the child has already reached; idempotent, never touches existing rows, never reopens a claimed quest, never touches locked chapters. Runs at the end of every unlock evaluation, at the start of the completion pipeline, in `submitPuzzleAnswer` and from the chapter pages (lock-free look first). It adds four reads per approval when nothing is missing and no writes (a count, not a timing).
- UI: `PairPuzzle` (tap a part, tap its tool; a Clear button, `aria-live` announcements, reduced-motion aware through the shared dial), gated-wreck message with "N more", item display names on the locked map (`getAdventureState` returns `itemNames`).

**Economy check (documented numbers)**

| Moment                                           | Coins |
| ------------------------------------------------ | ----: |
| Parrot Island completed (reward not yet claimed) |   210 |
| After claiming the Parrot Island reward (+75)    |   285 |
| Explorer ship price                              |   150 |

The 210 is 7 chores × 5, quests 20 + 30, the compass puzzle 10, the Home Port chapter reward 50 and achievements 10 + 25 + 30. A child who buys nothing else can afford the ship with 60 to spare, so no price or reward was changed. An integration test asserts it, so a later change to the numbers fails a test instead of stranding a child.

**Test counts** (`pnpm check`): unit **156** (was 124), integration **212** (was 196). E2E **60 passed, 13 skipped** (mobile, by design; was 57 / 12) with the new `phase5-cove.spec.ts`. `pnpm format:check` clean; no schema change and no migration (puzzle `type` is a free string), so `prisma migrate diff` was not needed.

**Concurrency and mutation checks** (done by hand, restored afterwards): removing `lockChildRow` from `submitPuzzleAnswer` makes the puzzle race test (8 parallel correct submissions) fail, and with the lock it passes (one attempt, rewards once). Removing the item gate fails three tests; stubbing the ensure step fails three.

**Issues met**

- First e2e run: `hasText: "Shipwreck Cove"` also matched Skull Reef's lock text ("Finish shipwreck cove"); the rows are now matched by their leading chapter number.
- The answer-leak check in the e2e first matched "re**pairs**" in a location description; it now matches the word `pairs`. (The real data never contains the key.)
- An existing integration test asserted that Shipwreck Cove unlocks as soon as Parrot Island completes; it now asserts it stays locked until the ship is bought.
- A TypeScript regex flag (`/s`) in an e2e file broke `pnpm check` once, so it uses `[\s\S]` instead.

**Known limitations / left out**

- Rope needs `HYGIENE`, `SCHOOL` or `PET_CARE` approvals; a household without such tasks cannot finish the main quest (the puzzle is unaffected). Noted in `docs/NEXT_STEPS.md`.
- The optional one-time `location.reward` for the cove was cut to keep the slice small.
- Puzzle attempt limits stay deferred (Phase 6 edge rate limiting); failed repair attempts are one row each, unbounded.
- A grandfathered child opening the chapter page gets their rows through a small write on that GET (service-owned, locked, idempotent, only when something is missing); the completion pipeline would heal them anyway on the next approval.
- Placeholder art only; the pair-match UI is tap-to-assign (no drag).
- Skull Reef, Whispering Jungle, Treasure Island and Phase 6 items untouched. Out of scope and untouched: real email provider, photos on submissions, `NOTIFICATION_RETENTION_DAYS`.

Everything left out is tracked in [`docs/NEXT_STEPS.md`](NEXT_STEPS.md).

## Phase 5, slice 2: Skull Reef

**What changed**

- ADR 0020 (committed before the route-plan and Kraken implementation): voyager gate and economy, the `route-plan` puzzle, the Kraken as chained puzzle stages without a cost, items and locations.
- **Voyager gate:** Skull Reef needs the cove completed and one `ship-voyager`; a purchase unlocks it in the same transaction; the locked map screen names both requirements; grandfathered children keep the chapter and get their quest rows from the ensure step.
- **Economy (measured, asserted by a test):** 285 coins after claiming Parrot Island, 135 after the explorer; the minimum cove (7 chores, ten-chores achievement) gave 210, then 365 after claim: 35 short of 400. Cove rewards raised in theme data: main quest 40 to 50, repair puzzle 15 to 25, new "Master Shipwright" achievement 30. Now **315 at cove completion and 415 after claiming** (15 to spare, side quest skipped). The voyager price stayed 400.
- **`route-plan` puzzle:** moves up/down/left/right checked by rule (several routes accepted, revisits legal, at most 64 moves); config rejects unsolvable boards; reefs are visible (planning puzzle) and no route exists in config or view.
- **Skull Reef content (PLAYABLE):** `navigate-the-reef` (5 chart pieces, held gate at the chart table, route puzzle), `defeat-the-kraken` (sequence, pair, route stages chained with `requiresObjectiveKey`, behind the chart quest, drops a Kraken Tooth), side quest `reef-scavengers`, eight locations, two items, manifest entries and SVG placeholders. Chapter reward unchanged (125 / 250 / 1 fragment).
- **A real bug found while building the Kraken:** a puzzle that belonged to a quest that was still locked behind `requiresQuestKey` was playable with "no progress", so a stage could be solved early, pay out, be marked solved and leave the quest stuck. `puzzleObjectiveGate` now refuses it (no attempt row); a regression test submits all three stages while the quest is locked.
- UI: `RoutePuzzle` (arrow buttons and arrow keys, undo, clear, polite live region, impossible steps refused client-side only as a courtesy); `puzzleWaitingFor` names the real prerequisite instead of "any unfinished objective".

**Test counts** (`pnpm check`): unit **186** (was 156), integration **234** (was 213). E2E **63 passed, 14 skipped** (mobile, by design; was 60 / 13) with the new `phase5-reef.spec.ts`. `pnpm format:check` clean; no schema change and no migration.

**Mutation checks** (by hand, restored): removing `lockChildRow` from `submitPuzzleAnswer` fails the route-puzzle race, the Kraken-stage race and the cove race; removing the locked-quest rule fails two tests; stubbing the ensure step fails both new ensure tests.

**Issues met**

- The old cove test assumed Skull Reef unlocked on the cove alone; it and `phase5-cove.spec.ts` now expect it locked behind the voyager.
- First e2e run: the chart table showed "not ready" instead of "needs 5 × Reef Chart Piece" because the puzzle objective was chained behind collecting. The item gate already orders it (as at the wreck), so the chain was dropped.
- The sequence puzzle lacked `data-puzzle-type`; added for parity.

**Known limitations / left out**

- No Kraken cost or fail state (a real cost needs an inventory debit ADR); route UI is buttons only; attempt limits still deferred to Phase 6; placeholder art.
- Children who already solved the repair puzzle do not retroactively get "Master Shipwright"; those who already claimed cove rewards keep the old amounts.
- Whispering Jungle and Treasure Island untouched. Out of scope and untouched: real email provider, photos, `NOTIFICATION_RETENTION_DAYS`.
- Rope fix shipped earlier in PR #12 (no engine change); the rope category filter was dropped because planks fill first under the first-match rule.

Everything left out is tracked in [`docs/NEXT_STEPS.md`](NEXT_STEPS.md).

## Phase 5, slice 3: Whispering Jungle

**What changed**

- ADR 0021 (committed before the implementation): no ship gate, artifacts as held items, `requiresItems`, the `clue-order` puzzle.
- **Economy (measured, asserted):** 330 coins after the reef with only the explorer and voyager bought and every reward claimed; the 800-coin captain ship is about 470 out of reach, so the jungle opens on Skull Reef alone (as the placeholder already did) and the captain stays a shop item. No price or reward was changed.
- **`requiresItems` gate:** location gates are now a list (`locationItemGates`, `puzzleItemGates`, `unmetItemGates`, pure); the server enforces every gate under the child lock in `submitPuzzleAnswer` and `visitLocation`, naming what is missing. `getPuzzleForChild` returns `gates` and keeps `gate`.
- **`clue-order` puzzle:** five rule kinds, `parseConfig` enumerates all orderings and rejects zero or several solutions and keys whose sorted order is the solution; the view is the things, the sentences and the hint, never the order.
- **Whispering Jungle content (PLAYABLE):** `follow-the-clues` (three chained artifact searches, then the ruins puzzle), `open-the-temple` (glyphs, then a 7 x 7 maze, behind the first quest), side quest `jungle-explorers`, seven locations, three items, manifest entries and SVG placeholders. Chapter reward unchanged (150 / 300 / 1 fragment). Treasure Island opens as an empty placeholder once the claim gives the fifth fragment.
- UI: `CluePuzzle` (read clues, tap things into places, tap a place to take one back, `aria-live`); the route board's wording is now "rock" so the maze does not talk about reefs.

**Test counts** (`pnpm check`): unit **204** (was 186), integration **250** (was 234). E2E **66 passed, 15 skipped** (mobile, by design; was 63 / 14) with the new `phase5-jungle.spec.ts`. `pnpm format:check` clean; no schema change and no migration.

**Mutation checks** (by hand, restored): removing `lockChildRow` from `submitPuzzleAnswer` fails the ruins race test; making the gate helper ignore `requiresItems` fails four tests (closed ruins, held-now, siblings and the multi-gate cove case).

**Issues met**

- The Skull Reef test asserted the jungle was an empty placeholder; it now asserts it unlocks, and the empty-placeholder assertions moved to Treasure Island.
- A `git checkout -- .` while recovering from a stopped PostgreSQL discarded uncommitted helper code once; it was re-added before anything was committed.

**Known limitations / left out**

- An artifact appears on the first chore of its search (engine grants per progress); clue sentences are reviewed by hand against their rules; tap-based UIs; placeholder art; attempt limits still deferred to Phase 6.
- Children who already had the placeholder jungle unlocked keep it and get quest rows from the ensure step (tested). The captain ship is not wired to any gate.
- Treasure Island untouched. Out of scope and untouched: real email provider, photos, `NOTIFICATION_RETENTION_DAYS`, Phase 6 items.

Everything left out is tracked in [`docs/NEXT_STEPS.md`](NEXT_STEPS.md).

## Phase 5, slice 4: Treasure Island (the finale)

**What changed**

- ADR 0022 (committed before the finale implementation): economy rebalance, the unlock, the finale design, the extra rewards and campaign completion.
- **Economy (measured, asserted):** the legendary ship was 1,500 coins against about 700 after the jungle (800 short, and the finale's own 1,000 arrives only after it unlocks). Now the ship costs **1,000** and the reef and jungle pay **+400**: reef chapter reward 125 to 175, Kraken quest 60 to 100, jungle chapter reward 150 to 200, `follow-the-clues` 50 to 70, `open-the-temple` 70 to 110, and four new puzzle achievements (Reef Navigator, Kraken Slayer, Clue Reader, Temple Explorer, 50 coins each). Result: **520** after the reef and **1,100** after the jungle reward, so the ship is affordable with 100 to spare; a test buys it.
- **Treasure Island (PLAYABLE):** unlock = jungle completed + 5 map fragments + `ship-legendary`; `find-the-treasure` = a 6-chore dig, then `treasure-lock` (sequence, hint recites the pattern), `treasure-runes` (clue-order) and `treasure-traps` (8 x 8 route), chained. The dig site needs the five map pieces held. No new puzzle type, objective type or gate key; nothing is spent.
- **Finale rewards:** 1,000 coins, 2,000 XP, the sixth fragment, `blackbeards-treasure` and `cosmetic-blackbeards-flag` (new crew-camp `flag` slot, theme data only), achievement Legend of Blackbeard Bay.
- **Campaign completion:** pure `adventureFinished`, `campaignComplete` in the adventure state and a map card; one `ADVENTURE_COMPLETED` parent notification per child and adventure written in the transaction that completes the last chapter (deduplicated; display name and adventure title only). **One migration** adds the enum value; no table changed.

**Test counts** (`pnpm check`): unit **212** (was 204), integration **265** (was 250). E2E **69 passed, 16 skipped** (mobile, by design; was 66 / 15) with the new `phase5-island.spec.ts`. `pnpm format:check` clean.

**Mutation checks** (by hand, restored): removing `lockChildRow` from `submitPuzzleAnswer` fails the parallel last-stage test and the lock race; skipping the completion notification fails three tests.

**Issues met**

- The jungle e2e (and two integration assertions) still expected Treasure Island to open straight after the jungle; they now expect it to wait for the legendary ship. The first full e2e run caught the spec.
- A first draft of the notification helper used `Promise.all` on the transaction client, which the project forbids; it now reads one query after the other.
- A stopped PostgreSQL once made a test run fail to connect; restarting it fixed it (nothing in the code).

**Known limitations / left out**

- The campaign-complete card is permanent while the campaign is complete, not shown once (that needs a stored flag). Only the starter ship has scene art. Placeholder art throughout; attempt limits remain deferred to Phase 6.
- Children who already claimed earlier rewards keep the old amounts; the four new achievements reach only children who solve those puzzles afterwards.
- Out of scope and untouched: real email provider, photos on submissions, `NOTIFICATION_RETENTION_DAYS`, Phase 6 items.

Everything left out is tracked in [`docs/NEXT_STEPS.md`](NEXT_STEPS.md).
