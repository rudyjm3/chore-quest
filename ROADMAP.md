# Roadmap

The consolidated list of deliberately unfinished items is in [`docs/NEXT_STEPS.md`](docs/NEXT_STEPS.md).

Status key: ✅ done · 🟡 partial · ⬜ not started. Dependencies are listed per phase.

## Phase 1 — Foundation (this milestone) ✅

| Item                                                                                                      | Status | Notes                                                 |
| --------------------------------------------------------------------------------------------------------- | ------ | ----------------------------------------------------- |
| Project scaffolding (Next 16, TS strict, Tailwind 4, shadcn)                                              | ✅     | pnpm, Prettier, ESLint 9                              |
| Database schema + 7 migrations                                                                            | ✅     | Validated on PostgreSQL 16; drift check in CI         |
| Idempotent seed (presets, routines, pirate adventure)                                                     | ✅     | Dev-only demo seed separate                           |
| Authentication integration (Better Auth)                                                                  | ✅     | Email + password; verification/reset added in Phase 2 |
| Child sessions (family code + PIN)                                                                        | ✅     | Lockout after 5 failures                              |
| Authorization policies + family isolation                                                                 | ✅     | Unit + integration tested                             |
| Domain services (family, child, task, routine, approval, progression, goal, reward, adventure, inventory) | ✅     | Representative operations implemented                 |
| Approval pipeline with idempotent rewards/goals/quests                                                    | ✅     | Concurrency-tested                                    |
| UI shells (parent + child), design tokens, shared components                                              | ✅     | Functional, not final art                             |
| Testing foundation (unit, integration, e2e smoke)                                                         | ✅     |                                                       |
| CI workflow                                                                                               | ✅     | `.github/workflows/ci.yml`                            |
| Documentation                                                                                             | ✅     | README, ARCHITECTURE, AGENTS, docs/*                  |

## Phase 2 — Family Management ✅

Depends on: Phase 1. Delivered in the Phase 2 branch; see `docs/BUILD_HEALTH_REPORT.md` for counts.

- ✅ Guardian invitations by email (hashed single-use tokens, 7-day expiry, audit; link shown to the owner as a fallback) and membership management UI
- ✅ Email verification + password reset (Better Auth) behind the `EmailSender` interface; development driver only (ADR 0008)
- ✅ **Real email provider**: Resend driver built in Phase 6 (ADR 0023); going live is a deployment task
- ✅ Child profiles: fixed avatar set, archive/restore UI, PIN reset UX (confirm + sign-out everywhere), family code rotation
- ✅ Task library UI: edit/archive/restore tasks, preset browser grouped by category
- ✅ Assignments: edit schedule, points, due time, end date; pause/resume/archive (edits never rewrite generated occurrences)
- ✅ Scheduled occurrence/run materialization (Vercel Cron, ADR 0007) replacing lazy generation
- ✅ Routines: reorder steps, optional steps, edit/archive/restore, completion windows enforced server-side
- ✅ Activity history pages with cursor pagination for parents (per child, date range) and children
- 🟡 Not done in Phase 2: adding/removing steps of an existing routine (the run/step-progress rows are created per run, so this needs a
  reconciliation design); per-child due times beyond the per-assignment time; "sign out everywhere" for parents

## Phase 3 — Goals and Rewards 🟡

Depends on: Phase 2 (history pages and scheduled job are done). Delivered on the Phase 3 branch; see `docs/BUILD_HEALTH_REPORT.md`.

- ✅ Goal management: edit goal and per-child assignment (dates, target override), archive/restore, explicit reset rules and expiry-job interaction (`docs/gameplay/GOALS.md`), idempotent progress repair from `goal_contribution`
- ✅ Approvals: bulk approve (one transaction per item, per-item results), parent note visible to the child, in-app notifications for parents and children with cursor pagination (ADR 0009)
- ⬜ Photos on submissions: **deliberately deferred** until `docs/development/PRIVACY.md` records a privacy review for storing children's images (draft: [`PHOTO_REVIEW.md`](docs/development/PHOTO_REVIEW.md), review approved by the owner, go/no-go checklist still open; nothing built)
- ✅ Reward catalogue (create, edit, archive, price, optional stock), child reward shop, parent resolve flow; points and stock reserved at request, refunded on denial (ADR 0010)
- ✅ Achievements gallery for children (locked = hint only)
- ✅ Parent audit log view (OWNER/GUARDIAN, cursor, action-prefix and date-range filters, readable summaries)
- ✅ Parent "sign out everywhere" (Phase 2 carry-over); server session reads now bypass the cookie cache so revocation is immediate
- ✅ Real email provider (Phase 2 carry-over): built in Phase 6 (ADR 0023)
- ✅ Adding/removing steps of an existing routine (Phase 2 carry-over): steps are retired, never deleted; unfinished runs from today on are reconciled (ADR 0011)
- ✅ Child can cancel their own open reward request (refund, stock restored); audit and notification times shown in household-local time; notification retention job (read 90 d / unread 180 d)
- ⬜ Not in scope, noted for later: notification email/push

## Phase 4 — Pirate Adventure 🟡

Depends on: Phase 3 pipeline stability, production artwork.

- ✅ World map: production ocean + six island markers and the five-tier ships integrated via manifest (owner-approved 2026-12-26/27); the crew camp draws the highest owned ship; the Captain, Pip and child avatar base are production art with three expressions each, and the Home Port scene, six location illustrations and Pip's expressions are integrated on the Home Port hub and location pages (2026-12-27); all six chapter scenes are production art; the 19 item and cosmetic icons are production art; the 11 achievement badges are production art; the reward chest and chapter/campaign celebration screens are built; worn items are drawn on the ship and the ship has a 12-frame sailing animation (crew camp); the dock page, the nameplate and the fog overlay on locked islands and chapters are built; the child side/back views and a flying Pip are used on the dock and lighthouse pages; puzzle choices and the route board use production icons and tiles; the map marker is production art and six synthesised sound effects play (opt-in) on taps, verdicts, chest claims and purchases. No placeholder art remains in the pirate manifest
- ✅ Home Port scene (functional, production art for the hub banner and locations): supply shop (ADR 0012), quest board (read-only), crew camp (equip/unequip, ADR 0013), lighthouse hints, hidden cove (one-time reward, ADR 0014); hub at `/child/port`
- ✅ Parrot Island (functional, placeholder art): Pip dialogue (static lines on the Home Port hub), feather grove and compass shrine location pages (`/child/adventure/[chapterKey]/[locationKey]`, ADR 0015), richer sequence-match puzzle screen (undo/clear, vague server feedback, `aria-live`)
- 🟡 Interactive quests + side missions (engine done; dialog/animation layer pending)
- 🟡 Collectibles & inventory screen ✅ (read-only treasure chest); ship upgrades/cosmetics shop ✅ (supply shop); equipping cosmetics ✅ (crew camp)
- ✅ Zustand-backed scene state, CSS/SVG feedback animation (reduced-motion aware) and an opt-in sound toggle, all client-only (ADR 0016)
- ✅ Home Port polish: lighthouse once per day (ADR 0017); quest detail dialog on the quest board and a dressed-up crew-camp ship scene (ADR 0018)
- ✅ Bundle/image pass measured: only the quest detail dialog is loaded lazily (quest board first-load JS −18 KB); chapter pages and the (SVG, ~1 KB) images have nothing worth splitting yet — see `docs/BUILD_HEALTH_REPORT.md`

## Phase 5 — Complete Pirate Campaign ✅

Depends on: Phase 4.

- ✅ Shipwreck Cove (functional, placeholder art): ship gate, salvage objectives, gated Wreck and the `pair-match` repair puzzle (ADR 0019); grandfathering and an idempotent ensure step for existing households
- ✅ Skull Reef (functional, placeholder art): voyager ship gate and cove economy, chart pieces, the `route-plan` puzzle and a three-stage Kraken built from chained puzzle objectives with no cost (ADR 0020)
- ✅ Whispering Jungle (functional, placeholder art): artifacts as held items found by chained chore objectives, the `clue-order` puzzle, a multi-item location gate (`requiresItems`) and a two-step temple; no ship gate because the captain ship is out of economic reach (ADR 0021)
- ✅ Treasure Island (functional, placeholder art): legendary ship gate (1,000 coins) with the economy rebalanced so it is reachable, the dig and three guards, the 1,000-coin finale reward with treasure and wearable flag, campaign-complete card and a once-only parent notification (ADR 0022). **Phase 5 content is complete.**
- ✅ Additional puzzle types in `src/game/puzzles`: `pair-match`, `route-plan` and `clue-order`

## Phase 6 — MVP Testing and Launch Preparation 🟡

Depends on: Phases 2–5.

- 🟡 Production email (slice A): Resend driver and audited outbox built and tested locally (ADR 0023); provider account, DNS records
  and a live smoke test remain
- ⬜ Full parent/child e2e journeys; load test of the approval pipeline
- ✅ Security hardening (slice B, ADR 0024): per-request nonce CSP and production HSTS; database-backed per-client limits on
  family-code lookup, child PIN sign-in and `/api/health` (HMAC-keyed, pruned); puzzle backoff instead of one `FAILED` row per
  wrong answer; `pnpm audit` in CI with narrow Prisma transitive overrides and Dependabot; server-action actor-coverage test;
  threat model (`docs/development/THREAT_MODEL.md`). Vercel Firewall rules and a penetration test remain deployment/pilot tasks
- ⬜ Accessibility audit (WCAG 2.2 AA) for both shells
- ⬜ Mobile performance budget; PWA manifest + offline shell
- ⬜ Privacy/COPPA legal review, data retention + deletion flows, parental consent copy
- ⬜ Pilot with a small group of families; bug fixes; Vercel + Supabase production setup

- 2026-12-27: map HUD pass from the concept boards: logo sign with the quest pack's name, side menu on large screens (bottom bar on small ones), island name plates with stars and small state badges, and an island-progress card. Next: the island page (location markers, the docked ship, island progress).
- 2026-12-27: island page from the concept boards: state badges on places, the child's ship moored in the scene (animated), island-progress card.
