# Pirate Adventure asset decisions

Status: owner decisions required before production art is generated or integrated.

Authority: the approved Parrot Island reference defines the visual direction for all six chapters. The four incoming ZIP packages remain prototype/reference material. See `asset-audit/visual-direction.md`, `asset-audit/PROVENANCE.md` and `PRODUCTION_VISUAL_STYLE_GUIDE.md`.

| #   | Owner approval needed                                                       | Recommendation                                                                                                                                                                                                      | Effect if approved                                                                                       |
| --- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1   | **Pilot art strategy:** placeholders, cleaned prototypes, or production art | Keep the current SVG placeholders until the P0 production set is ready. Use cleaned prototypes only for internal layout/playtesting, not the pilot.                                                                 | Avoids presenting off-direction or low-resolution prototype art as final.                                |
| 2   | **Production visual style guide**                                           | Approve `PRODUCTION_VISUAL_STYLE_GUIDE.md` as the brief for all six chapters.                                                                                                                                       | Unblocks consistent generation and art review.                                                           |
| 3   | **Single Chore Quests logo**                                                | Use the pirate-hat badge in the approved reference only as direction; commission an original vector wordmark, clear the name/trademark, and approve light/dark variants before icons are produced.                  | Unblocks branding, favicon, PWA and social assets.                                                       |
| 4   | **Temporary use of the 22 audited prototype files**                         | Permit only in a clearly separated `prototype/` path for internal testing after the listed mechanical cleanup. Do not overwrite source files or manifest placeholders.                                              | Allows optional layout tests without implying production approval.                                       |
| 5   | **Prototype cleanup work**                                                  | Approve non-creative cleanup only: remove isolated alpha specks, crop frame remnants and retain the untouched originals.                                                                                            | Makes approved temporary files usable without changing the audit trail.                                  |
| 6   | **World-map implementation**                                                | Produce a clean 16:9 ocean/world base and six separate transparent island markers. Keep locked/current/completed states as code-drawn overlays.                                                                     | Prevents baked labels and state duplication; preserves responsive placement.                             |
| 7   | **Scene hotspot retuning**                                                  | Allow hotspot coordinates to be retuned once per chapter after the final 16:9 scene composition is approved. Freeze them after integration QA.                                                                      | Lets art compose naturally while keeping interaction targets accurate.                                   |
| 8   | **Parrot Island layout mapping**                                            | Use the approved island's lookout tower for Pip, ruins for Compass Shrine, shore for Sunny Beach and a nearby clearing for Feather Grove, subject to the final hotspot pass.                                        | Converts the reference composition into the built four-location chapter without copying mock quest text. |
| 9   | **Five-ship production rig**                                                | Reject the prototype ships for wearable anchors. Produce five consistent ships with fixed mast, deck, sail and flag geometry; measure anchors from final exports.                                                   | Unblocks correct ship tier display and cosmetic overlays.                                                |
| 10  | **Character direction**                                                     | Produce transparent Captain and Pip sprites first. Pip keeps the approved round proportions, bright red/orange plumage and black pirate hat; do not use the earlier portrait as the model.                          | Aligns dialogue and chapter art with the approved reference.                                             |
| 11  | **Incoming ZIP storage**                                                    | Keep ZIP binaries out of normal Git. Retain checksums in the audit and store the archives in controlled project storage; use Git LFS only if the team needs repository-based access.                                | Avoids a large binary history while preserving traceability.                                             |
| 12  | **Rights/provenance gate**                                                  | Do not ship generated or prototype art until the owner records generation dates, service/tier terms, prompts/reference inputs, hand edits, licence review and logo/trademark status in `asset-audit/PROVENANCE.md`. | Provides the minimum review trail for commercial use in a children's product.                            |
| 13  | **Owner-confirmed inspiration thumbnails**                                  | Keep them uncommitted and do not use them as generation references unless their sources and licences are recovered. They are not ChatGPT-created Chore Quests designs.                                              | Avoids importing unknown third-party style or rights risk.                                               |

## Recommended approval order

1. Approve the visual style guide and production-only pilot strategy.
2. Choose and clear the logo direction.
3. Approve the map layering and one-time hotspot-retune policy.
4. Commission the ship rig, world map/islands, Home Port and Parrot Island scenes, then Captain and Pip.
5. Complete the provenance gate before any production asset is promoted into `public/`.

## Decision record — 2026-12-26/27: world map and island markers approved

The owner approved **world map v3** and **all six island markers** (Home Port, Parrot Island, Shipwreck Cove, Skull Reef, Whispering Jungle, Treasure Island) on 2026-12-26/27. This implements decision 6 (clean 16:9 ocean base plus six separate transparent islands; state drawn in code).

- Source candidates: `design/incoming/production-candidates/2026-12-26/` (normalized masters in `approved-normalized-masters/`).
- Shipped under `public/assets/adventures/pirate/` (manifest ids `map.world`, `island.<chapterKey>`, `placeholder: false`). Islands share a baseline at y=950 of 1024 (content x 87–937).
- Everything else in the pirate manifest remains a placeholder.
- This records the owner's approval only. It does not assert that the rights/provenance gate (decision 12) is cleared; see `asset-audit/PROVENANCE.md`.

Shipped file hashes (verified with `sha256sum`, 2026-12-27):

| File                                      | SHA-256                                                            |
| ----------------------------------------- | ------------------------------------------------------------------ |
| `world-map/map-world.png` (3200×1800 RGB) | `a9c006c93c63924fa860eaf4de591135a4b18cd9b95aa035c8b7760a7dfc8aac` |
| `islands/home-port.png`                   | `b98c1134a04c032eacfa50dd66d85bed60afc812431f24a98201ad80b8c9284c` |
| `islands/parrot-island.png`               | `27b1723cc965cadfb868fee02dde5c7ea0784dc399895a2395ff99373d6efbff` |
| `islands/shipwreck-cove.png`              | `e0e8e6c8964d5266b5d0fc22d62e55340013c50bfc7683c94fee574b2d6e74b7` |
| `islands/skull-reef.png`                  | `023597b39770f6d54cdecf59c68b7392acccb1a52983bab2021e38fec4d82ce6` |
| `islands/treasure-island.png`             | `cb5ba8cfb2ea01a392aa0289b6dff48d02bcaedfb7fdf4ea6f3e380639d1ce62` |
| `islands/whispering-jungle.png`           | `5f9b7dbbe07a7745a1915e51e74c266b90b4e755c6fa3cafb9846a360ed173cd` |

## Decision record — 2026-12-27: five-tier ship art approved

The owner approved the five Pirate ships on 2026-12-27 (640×480 RGBA PNG, displayed at 320×240 at 2x). They replace the prototype ships and the `ship-starter.svg` placeholder (deleted).

- **Tier order (manifest, `items.ts`, shop):** `starter`, `explorer` (red), `voyager` (blue), `captain` (black/skull), `legendary` (gold). Manifest ids `ship.<tier>`, `placeholder: false`.
- **Order note:** `design/incoming/uploaded-zip-assets/review-decisions/PRODUCTION_WORK_PLAN.md` lists the gold/blue/black ships in a different order. The owner chose the manifest order above; it follows the item tiers (1–5) and is the one the app uses.
- **Shared rig:** all five share one rig (1280×960 masters: bbox x293–986, y100–920, mast top x577 y100, waterline y919, bow tip x985). The crew camp therefore uses one set of slot anchors for every tier (`src/game/themes/pirate/camp.ts`); measurements are in `asset-audit/ship-anchor-assessment.md`.
- **Source candidates:** `design/incoming/production-candidates/2026-12-27/` (normalized masters in `approved-normalized-masters/`, rig data in `ship-rig-measurements.json`).
- This records the owner's approval only; the rights/provenance gate (decision 12) is not cleared by it.

Shipped file hashes (verified with `sha256sum`, 2026-12-27):

| File                       | SHA-256                                                            |
| -------------------------- | ------------------------------------------------------------------ |
| `ships/ship-starter.png`   | `452ef6e6018b242f3b7d7c7d9ff41cbb7cda3ef15c2993624d7aae3bac5f16e4` |
| `ships/ship-explorer.png`  | `a1288277984af4568a9e69b17cc2a61a96a618728564f74c20dee063f5acd6b5` |
| `ships/ship-voyager.png`   | `52f0370ad7facde7dd1aaaeff9358e587f4468844cdff69a2cf5d4957734cfff` |
| `ships/ship-captain.png`   | `c5c39affcd2dfdd0b79ac77d36061926e1792d89a0df89bf24821ee61440fde9` |
| `ships/ship-legendary.png` | `f4fbdab9a6f5baf24fad9c2111fb81a7162dc884fb504e68997bb31e823973cf` |

## Decision record — 2026-12-27: Captain, Pip and child avatar base approved

The owner approved the three characters on 2026-12-27. Shipped as 2x RGBA PNGs: `character.captain` (512×768, displayed 256×384), `character.pip` (512×512, 256×256) and the new `character.child-avatar-base` (512×768, 256×384), all `placeholder: false`. The old `captain.svg` and `pip.svg` are deleted.

- The avatar is a hatless, gender-neutral base so head cosmetics can be layered later. Pip has no hat (the hat belongs to `cosmetic.captain-hat`).
- Not yet produced: expressions (three each for the captain and Pip), other poses, Pip flying, avatar side/back views, and the logo.
- Relative character scale is not encoded in the files; it is set where they are placed. No UI draws these three characters yet.
- Source candidates: `design/incoming/production-candidates/2026-12-27/characters/`. This records the owner's approval only; the rights/provenance gate (decision 12) is not cleared by it.

| File                               | SHA-256                                                            |
| ---------------------------------- | ------------------------------------------------------------------ |
| `characters/captain.png`           | `07be564ff33a83113754b81517746738ca0c2145e46a4d51e6a88d2b47c87bc9` |
| `characters/pip.png`               | `5f6b5c3e7e49200c1e932cdb3181e96833dbcde4e5253ecc2155692fa1a036b6` |
| `characters/child-avatar-base.png` | `af9b0e8ebecbd83b21ad78eaf15e55e2aa182f69fa6a4309737212a20da4f63f` |
