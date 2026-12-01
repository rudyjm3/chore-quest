# Privacy and children's data

Chore Quests expects children under 13 to use the child interface. This document separates the
technical controls already built from the legal/privacy work that still requires review. **Nothing here
is a claim of legal compliance.**

## Data collected about children (by design, minimal)

| Data                    | Where                                                        | Why                                                               | Optional |
| ----------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------- | -------- |
| Display name / nickname | `child.displayName`                                          | Identify the child to the family                                  | required |
| Avatar key              | `child.avatarKey`                                            | Cosmetic, one of 12 fixed keys (`src/lib/avatars.ts`); no uploads | yes      |
| Birth year              | `child.birthYear`                                            | Future age-appropriate content; unused today                      | yes      |
| PIN hash                | `child_credential`                                           | Family-managed sign-in                                            | yes      |
| Activity data           | occurrences, completions, goals, rewards, adventure progress | Core function                                                     | —        |
| Session metadata        | `child_session` (timestamps, issuing parent)                 | Security                                                          | —        |

Not collected: child email, surname, photo, free-text about the child beyond parent-written notes,
precise location, device identifiers beyond the session cookie. No third-party analytics or ads SDKs
are included. Next.js anonymous telemetry applies to the build tool only (opt out with
`npx next telemetry disable`).

Phase 2 added **no new child data**. Adult data added: invitee email addresses (`family_invitation`, kept until the owner
revokes it or the family is deleted) and outgoing mail (`email_outbox`: address, subject and body with its link, pruned after 7 days; ADR 0023). With
`EMAIL_DRIVER=resend` the address and message are also processed by Resend: include it in the legal review.

Phase 3 added **no new child data**. Notifications and reward requests reference the child's existing display name and the parent-entered
reward/chore titles and notes. Parent notes on approvals are shown only to the child they are about.

### Photos on submissions: deferred

Attaching photos to chore submissions is **not implemented**. Storing children's images (and, by accident, their surroundings, faces or
location metadata) requires a documented privacy review first: legal basis and parental consent under COPPA/GDPR-K, storage location and
region, EXIF stripping, retention and deletion, who can view, moderation, and a processor assessment of the storage vendor. Until that
review is recorded in this file, submissions carry text notes only and the child UI has no upload control. The review document is approved by the owner (2026-11-13), but its go/no-go checklist is still open, so the feature stays blocked. The review (status
**approved as a document; build not cleared**) is in [`PHOTO_REVIEW.md`](./PHOTO_REVIEW.md).

## Technical controls in place

- Children never create accounts; a parent/guardian creates the profile (a form of parental control).
- Parents can archive a child (sessions revoked) and delete a family (cascading delete of all household data).
- Audit history for sensitive parental and reward actions.
- Data minimisation enforced by schema (no email/surname columns on `child`).
- `family_settings.historyRetentionDays` reserved for a retention job.

## Requires legal/privacy review before launch (not implemented)

- **COPPA (US)**: verifiable parental consent flow and record-keeping, direct notice to parents, privacy
  policy content, data access/deletion requests, limits on retention, operator contact details.
  Parent-created profiles help but do not by themselves satisfy "verifiable" consent.
- **GDPR / UK GDPR and the Age Appropriate Design Code** if serving EU/UK families: lawful basis, child-
  friendly notices, default high-privacy settings, DPIA.
- **App store / platform policies** if packaged as a PWA/app targeting children.
- Retention schedule and automated deletion job; export of a family's data.
- Review of every parent-entered free-text field (task notes, reward names) as potential personal data.
- Vendor assessment of Vercel and Supabase as processors (DPAs, regions).

## Guidance for contributors

- Do not add child data fields without updating this document and getting a review.
- Do not log child identifiers with content; prefer ids in structured logs.
- Keep the child UI free of external links, chat, or user-generated public content.
