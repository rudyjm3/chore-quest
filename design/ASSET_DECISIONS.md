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

## Decision record — 2026-12-27: Home Port scene, six locations and Captain/Pip expressions approved

The owner approved the Home Port scene, the six location illustrations and the six Captain/Pip expressions on 2026-12-27. All are `placeholder: false`; the old `scenes/home-port.svg` is deleted.

- **Home Port scene** (`scene.home-port`): shipped as a 3200×1800 WebP, displayed at 1600×900. It is a 1.9x Lanczos upscale of a 1672×941 model output.
- **Locations** (`location.crew-camp`, `dock`, `hidden-cove`, `lighthouse`, `quest-board`, `supply-shop`): 1760×1176 WebP, displayed at 880×588 (2x). They are a 1.15x upscale of the model output.
- **Expressions:** `joyful`, `thinking` and `surprised` for the Captain (512×768 RGBA, displayed 256×384) and Pip (512×512, displayed 256×256): `character.captain.<expression>`, `character.pip.<expression>`.
- **Dock:** `location.dock` ships in the manifest but has no destination page yet; none was invented.
- **Hotspots not retuned:** the scene is used as a hero banner on the Home Port hub, not a clickable hotspot map, so no hotspot coordinates were changed.
- **UI use:** the hub shows the scene as a banner, a location thumbnail per place card, and Pip's expression matching his dialogue situation; each location page (crew camp, lighthouse, hidden cove, quest board, supply shop) shows its illustration as a header.
- This records the owner's approval only; the rights/provenance gate (decision 12) is not cleared by it.

Shipped file hashes (verified with `sha256sum`, 2026-12-27):

| File                               | SHA-256                                                            |
| ---------------------------------- | ------------------------------------------------------------------ |
| `scenes/home-port.webp`            | `0a4904815c7c47295073c79f5dc01d7ae9b979bd66b28cc47522f526d0d41d89` |
| `locations/crew-camp.webp`         | `9d47653a426e030fd5044ab9d99e50ee12f17695db59f07f15017ba5b36a05c1` |
| `locations/dock.webp`              | `a395ca84af7961def31d29211187436b422f616d02a9a6197ff89e3914a75502` |
| `locations/hidden-cove.webp`       | `f219056c543f2a228855874386d62b8fff62e116a5b5c1984342155424ce163b` |
| `locations/lighthouse.webp`        | `d7cc594f5056a5620b523c99031dd9ee0b54ced83220a6f5081645895797b6ab` |
| `locations/quest-board.webp`       | `a04700c233bd7e5098fb4f1f88ba109fd9986fd4f952b27ed2e5f58f78f9ad0e` |
| `locations/supply-shop.webp`       | `8de1dcfb3ebd78a353aa932c409e9e5397775c792ea01324ee9df382709cf356` |
| `characters/captain-joyful.png`    | `8302db3a556add8d2631d574fd0f9657924e9743e8bb016ac8f853d31b5d841e` |
| `characters/captain-thinking.png`  | `9640d66bc974770dabb7b7c9523eaa358f5efadeaf1c68987eaac5a819e4b411` |
| `characters/captain-surprised.png` | `fa38a8b700cc775bc408e227b0df926ae61ad218fc7992602dba3c4e2215c3b1` |
| `characters/pip-joyful.png`        | `fd1ac0b5872b0c870ac12d01ec38c1c8d62da1b34f3245310d95bfe8cd51d332` |
| `characters/pip-thinking.png`      | `fd737d24aaab412bb234c88128ae5115f23a061d0c4b6c6b0ab1df1db9265f81` |
| `characters/pip-surprised.png`     | `99715a8c021bc7029c3e06fe6776ab17317e0d25627ea96c6e5b13844144eac1` |

## Decision record — 2026-12-27: five chapter scenes shipped under delegated approval

The owner delegated approval of the remaining production art to the assistant on 2026-12-27 ("continue on all work needed without me checking in to approve anything"). The Parrot Island, Shipwreck Cove, Skull Reef, Whispering Jungle and Treasure Island scenes were therefore **not individually reviewed by the owner before merge**; they passed an automated vision audit and a hotspot-overlay check (each hotspot sits on its intended landmark, no baked text, UI, pins, characters or reward items). The owner can still reject any of them after merge.

- Shipped as 3200×1800 WebP (Lanczos 1.9x upscale of a 1672×941 model output), displayed at 1600×900; `placeholder: false`. The five placeholder SVGs are deleted.
- Landmarks were painted to the existing authored hotspot positions in `src/game/themes/pirate/adventure.ts`, so the hotspots were not retuned.
- Treasure Island deliberately shows no chest or gold (reward state is app-rendered). Skull Reef shows a friendly skull-shaped rock and no kraken.
- Parrot Island was rebuilt from `parrot_island_scene.jpg` with its baked pins, route, speech bubble and parrot removed; the other four were created from the approved island markers and the Parrot Island reference.
- Source candidates: `design/incoming/production-candidates/2026-12-27/scenes/`. This does not clear the rights/provenance gate (decision 12).

| File                            | SHA-256                                                            |
| ------------------------------- | ------------------------------------------------------------------ |
| `scenes/parrot-island.webp`     | `3e3dd69c32f20dd7b584591216e9f959cf78468dec288469b561766031c4fd03` |
| `scenes/shipwreck-cove.webp`    | `b65fa71698875a484d822819b43478c72d43fce30e6b0830cdc38b95d234ffba` |
| `scenes/skull-reef.webp`        | `c20a76859b56212b5ce1f29449d82569f17085abcad54a33441c63dc125c0819` |
| `scenes/whispering-jungle.webp` | `e46d68be598b7fcf9c838976a0f8add29e9292fe442202b383c68439af0aa619` |
| `scenes/treasure-island.webp`   | `c5868baf941076c10b3b8d5550318154c1045d0f3480551b035ae19d2e2fa4f2` |

## Decision record — 2026-12-27: 19 item and cosmetic icons shipped under delegated approval

Delegated approval, as in the chapter-scene record above: the 14 collectible icons (including the previously missing `item.magic-compass`) and the 5 cosmetic/upgrade icons were not individually reviewed by the owner before merge. They passed a vision audit on dark and light backgrounds and a 48 px readability check. The owner can reject any of them after merge.

- Shipped as 192×192 RGBA PNG (2x of the 96×96 manifest size), `placeholder: false`; the 18 placeholder SVGs are deleted.
- Four icons (kraken tooth, cove pearl, doubloon, magic compass) were re-cut after the first pass removed highlights; pocket removal is now only applied where an item has real holes.
- No letters or numbers appear on any icon (charts and maps are pictures only). Source candidates: `design/incoming/production-candidates/2026-12-27/items/`. This does not clear the rights/provenance gate (decision 12).

| File                                    | SHA-256                                                            |
| --------------------------------------- | ------------------------------------------------------------------ |
| `collectibles/supply-crate.png`         | `f345716d44ed8a6c5a2dbd07dbc97c0ff79a50feb255401baeef604b3d89f3f3` |
| `collectibles/compass-feather.png`      | `89537a797ae5fcdbc987a582339919b566ba261c69ee652693c4a0d8066231ab` |
| `collectibles/salvage-plank.png`        | `31bf965361baa9e85be336d46828633e5dc874b26a0af78d96a659966c19afed` |
| `collectibles/rope-coil.png`            | `8ead2efc972320429bd2d6f669f2b251b5282c7def777f9708b90fb1ba81e233` |
| `collectibles/chart-piece.png`          | `17973e825cd600347bbb3925f0e03f5ef37381edd01a4acb018604a572729ab6` |
| `collectibles/kraken-tooth.png`         | `3e1c7988181f26192f235f968980d32f0bbbe9d74ade9eac73b7dc170b0d1d2c` |
| `collectibles/jade-idol.png`            | `6d8cef2812f245ac387f721baf280eb95542c81f27480aa174d45c514a760f8b` |
| `collectibles/stone-mask.png`           | `38d1a9f2af384a986d0b77e8321c395a02d6adc22e4bb6fcf78baeb7344d9237` |
| `collectibles/sun-key.png`              | `f1d0902c87e20536d6c856f0a138346558b8933772f4478a9068126c2932257a` |
| `collectibles/blackbeards-treasure.png` | `a206e879e1973160f4a8ca8853a50cbb8da2ee05cfd734c50aa3b07a3f4be123` |
| `collectibles/map-fragment.png`         | `b968be679a9042b5ff4c6dd64394deffb6cb889bc50231d0160db3966a320e9b` |
| `collectibles/cove-pearl.png`           | `a0956d06930ddb21129696830918fbf03831704b12bceda89660618dfb012c30` |
| `collectibles/gold-doubloon.png`        | `4ad6654df3b1df32ae1fcf7d74f71c0eb4f3b4f225f6b1f288a1c3fa360c1570` |
| `collectibles/magic-compass.png`        | `52ecbe1697b0ce2f4b69fc3c21930b343709194220f17863b87ab3778221c967` |
| `cosmetics/blackbeards-flag.png`        | `2d46e822340a2525ebf156b37c51227340e57171f8c5cb2fd4802d56b26cc652` |
| `cosmetics/patched-sail.png`            | `9ed21317d5fe86a016580877a8cfb555e980e299f996d72bdc704ad86287f357` |
| `cosmetics/parrot-perch.png`            | `937e4a13efb6f43d16e020dd981c226f630130bf2a7e66621bdc4b78c18aa092` |
| `cosmetics/brass-cannon.png`            | `0fa75405d8fc744c2815b7cf3e0be7f3904c19d8d2728139b0c8ee1528cbb7e8` |
| `cosmetics/captain-hat.png`             | `9e718430da3ca01fe748aaef8ea0622b32c713b32595ca6e5b189b9b7de853f2` |

## Decision record — 2026-12-27: Chore Quest brand (name, wordmark, emblem, app icons)

- **Name:** the owner declared "Chore Quest" final on 2026-12-27. User-facing copy, email templates, metadata, docs and CI now say "Chore Quest" (not "Chore Quests").
- **Trademark/name search: NOT done.** The plan requires a clearance check before launch; nothing in this repo asserts the name is cleared. Do it before store submission.
- **Art:** an original wordmark and compass-wheel emblem generated for this project (not extracted from any baked mockup), approved by the assistant under the owner's delegation; the owner has not individually reviewed them and can reject them. The emblem is deliberately text-free and the wordmark is a separate file.
- Shipped: `public/brand/` (wordmark 1600×400, emblem 1024×1024, PWA icons 192/512 and a maskable 512), `src/app/icon.png`, `src/app/apple-icon.png`, `src/app/favicon.ico`, and a web manifest (`src/app/manifest.ts`). Sources: `design/incoming/production-candidates/2026-12-27/brand/`.
- This does not clear the rights/provenance gate (decision 12).

| File                 | SHA-256                                                            |
| -------------------- | ------------------------------------------------------------------ |
| `emblem.png`         | `1f7fda0ff30faa380946ac95f50b9346e5c6489279ca928d9c6a2cc3e8d16d0a` |
| `wordmark.png`       | `7353de02437898e2600ca51afe87e730312d2d25dcd6cacae24ac646355bd04b` |
| `icon-192.png`       | `c4d972c743a3415207b202ff251462a4db681b19dd6ca349aebc3c92b2d81937` |
| `icon-512.png`       | `1de9321f0dda0d7f47ace4324d724822ada06798533c1499977ad9d74c10992d` |
| `maskable-512.png`   | `11ed71a3728124d00c37c6cd3083ffc02c518009d7dc2896f2bc848c0d002835` |
| `app/icon.png`       | `1de9321f0dda0d7f47ace4324d724822ada06798533c1499977ad9d74c10992d` |
| `app/apple-icon.png` | `cdfc6cc99d57a5300593f3e4f18e2360dcd335955b5ae65ece4f31cf34134d70` |

## Decision record — 2026-12-27: 11 achievement badges shipped under delegated approval

Delegated approval as in the earlier 2026-12-27 records: the badges were not individually reviewed by the owner and can be rejected after merge. They passed a vision audit on dark and magenta backgrounds (consistent medallion family, no baked text or compass letters, no halos).

- 192×192 RGBA PNG displayed at 96×96, `placeholder: false`, manifest ids `achievement.*` (type `icon`), one per `pirateAchievements` entry. All medallions share one diameter (1000 px in the 1024 master).
- The badge gallery (`/child/achievements`) now renders them; locked badges are shown greyscale at 50% opacity. The gallery resolves the theme through the achievement's `adventureKey` so the page stays theme-neutral.
- Source candidates: `design/incoming/production-candidates/2026-12-27/badges/`. This does not clear the rights/provenance gate (decision 12).

| File                                 | SHA-256                                                            |
| ------------------------------------ | ------------------------------------------------------------------ |
| `achievements/deckhand.png`          | `709239d14d2716293d47c9cf8eaa1cf9a3472d2e31f6fc0ea1ce8d7537afab39` |
| `achievements/able-seaman.png`       | `c8562e7ea8d2789a4a30a1f6d65a7be694afa59e847b7b9a32874bec0bc41880` |
| `achievements/ship-shape.png`        | `09b0f489253973a305f926c24213f8cfb6deb8049172ff11ec533f8d3168e791` |
| `achievements/anchors-aweigh.png`    | `ba6325964ba9cb29ed5d63a4d4ac19ac89a0829e611b0aec0415bb8e1048a0a6` |
| `achievements/true-north.png`        | `ccdbac762ae8467da43fa89ec67e4615f21c8e687416e6e3beb677aeea6ffb41` |
| `achievements/master-shipwright.png` | `fe8f4d12e6a4d5e9d8f19a45ca5a647048fb24571083ef1dc8e0b34dc8ce93d3` |
| `achievements/reef-navigator.png`    | `b9b76526e874aed7c5699170c8d9956fb825f3171b2f5ec9a2986f4a14f3878f` |
| `achievements/kraken-slayer.png`     | `1bdab7c1cf08ed97a3e6922173f9806a585496a7c50ecc869688315b433dd479` |
| `achievements/clue-reader.png`       | `b3ea2ba43fd8c54d348bf0dd4662b9636cdecbb143d4bca4a585f2846cd121d2` |
| `achievements/temple-explorer.png`   | `8344de3e5ae9d43298fa77a21117ccf846ecf60cb450ca9d998e4fa176ccff33` |
| `achievements/legend.png`            | `d76089c6534e6067ef7a28971e2df676a3670337ef90db9b6ca786565f36f554` |

## Decision record — 2026-12-27: social share image

`src/app/opengraph-image.png` (1200×630) is the wordmark and emblem over a darkened, blurred crop of the Home Port scene. It is composed locally from shipped assets (no new generation) and approved by the assistant under the owner's delegation; the owner has not individually reviewed it. SHA-256 `d40896c54330693938a13b24fa16f46bfd8c2ff1d941c22a8498edeabffda10e`. Next serves it as the Open Graph image; `metadataBase` comes from `NEXT_PUBLIC_APP_URL`. Rights/provenance gate not cleared (decision 12).

## Decision record — 2026-12-27: reward chest and celebration screens (delegated approval)

The owner asked for the reward chest and celebration screens on 2026-12-27 and had delegated approval of art; the chest was not individually reviewed by the owner and can be rejected after merge.

- Art: `ui.reward-chest-open` was redrawn from the selected `reward_chest.jpg` design (red-brown chest, gold brackets, keyhole plate, gold and three blue gems) as a complete sprite, with the loose star coin, diamond, map and table removed; `ui.reward-chest-closed` was edited from that exact render (lid shut, contents removed). Both share one baseline and scale so swapping does not jump. 512×512 RGBA, displayed at 256×256.
- Rays and confetti are CSS (`CelebrationStage`), not art, and switch off for reduced motion.
- Screens: the chapter page shows a tap-to-open chest (with the Captain) when a chapter is complete; the adventure page shows an open-chest celebration when the whole campaign is complete. The reward is still granted only by `claimChapterReward` (idempotent); the screen only presents it.
- Rights/provenance gate not cleared (decision 12).

| File                         | SHA-256                                                            |
| ---------------------------- | ------------------------------------------------------------------ |
| `ui/reward-chest-closed.png` | `7787e9a1d7f27fff8097f582ee2f812990f03823b2f0cc08222c55176591d6c8` |
| `ui/reward-chest-open.png`   | `d39b70682efd181ebc5050b532328e7ea6e764dba241fd63c1087074b4a710ac` |

## Decision record — 2026-12-27: worn ship overlays and sailing animation (delegated approval)

Built on the owner's request (2026-12-27) under the standing delegation; not individually reviewed by the owner, who can reject it after merge.

- **Sailing animation:** 12-frame strips per ship tier, derived from the approved 640×480 ship masters by a smooth displacement field (pennant flutter, sail billow) rather than regenerated, so hull geometry cannot drift (frame 0 vs 6 silhouette IoU 0.984, the difference being the moving flag and sail only). 480×360 frames, 5760×360 lossy WebP with alpha, declared 3840×240, 1800 ms loop. Whole-ship sway and bob stay in CSS (`animate-sway`), so worn items ride with the hull.
- **Worn overlays:** the hat, sail patch and deck items (perch, cannon) are drawn on the ship from their approved item icons at theme-defined anchors; only the Blackbeard flag got dedicated art (`worn.cosmetic.blackbeards-flag`, a pennant that covers the ship's own and attaches at the mast), found by redrawing the flag icon. Convention: an asset id `worn.<iconKey>` overrides the icon on the ship.
- Overlay centres and widths are in `src/game/themes/pirate/camp.ts` (`overlay`), tuned by eye against the Voyager ship in the browser; one set covers all tiers because the rig is identical. Sail billow is a few pixels, so a patch can drift slightly against the cloth.
- Rights/provenance gate not cleared (decision 12).

| File                                 | SHA-256                                                            |
| ------------------------------------ | ------------------------------------------------------------------ |
| `ships/ship-starter-sailing.webp`    | `76f42015fd3dc3d4001bc617f880be9a15f4eb8b647e00dc5dc4c1abf922a757` |
| `ships/ship-explorer-sailing.webp`   | `dd4ae48ca4e4de75f054ca2b570e1b3b58049105d4d346b2c01fe30a1f608a0f` |
| `ships/ship-voyager-sailing.webp`    | `80c175dec60a22145ed16ee2243149fa6900171764fdd28da4be610923ef0b7d` |
| `ships/ship-captain-sailing.webp`    | `204f5ef17d088e61399b4d0cddb29b37138758c94643475ae8130a0af934d089` |
| `ships/ship-legendary-sailing.webp`  | `f0ea88e8a195209ee6c55b2b54cf8bdaba821aa59f123f4006299e9acad18d71` |
| `overlays/worn-blackbeards-flag.png` | `08715eac25cf85a6d82c4c1789cd890ad0f76da025fac579971d39ba730ec53c` |

## Decision record — 2026-12-27: dock page, nameplate and fog (delegated approval)

Built at the owner's request (2026-12-27) under the standing delegation; not individually reviewed by the owner, who can reject it after merge.

- **Nameplate:** `ui.nameplate` was redrawn from the retained `blank_nameplate.png` as a hanging wooden sign with a blank parchment panel (no text in the art). 998×300 RGBA, declared 499×150. The app draws the text (`NamePlate`); the panel occupies x 5.6–94.4% and y 38–84% of the art and the text is sized in container units so it fits at any width.
- **Fog:** `ui.fog` is a soft mist bank painted on black and converted to alpha by luminance, with edges faded to zero so no rectangle shows. 1200×800 lossy WebP with alpha, declared 600×400. It veils locked islands on the world map (85% opacity, still dimmed and greyscale underneath) and fills the locked-chapter page. The prototype `locked_fog_overlay.png` is not used.
- **Dock page** (`/child/port/dock`): the child's highest ship on a nameplate with its sailing animation, "Set sail" and "Dress the ship" links, and the next ship up with a link to the supply shop. Read-only; it adds no writes and no new service.
- Rights/provenance gate not cleared (decision 12).

| File               | SHA-256                                                            |
| ------------------ | ------------------------------------------------------------------ |
| `ui/nameplate.png` | `f7d5d04a1abb6549e749807efce860c6de6e9e58e277f57f429d16e746697349` |
| `ui/fog.webp`      | `7861e8a1c61be593ee5ccba39dc904146b08aff6df8dafb791e25e5666b772b1` |

## Decision record — 2026-12-27: child side and back views, flying Pip (delegated approval)

Built under the standing delegation (the owner asked to continue the remaining list in order); not individually reviewed by the owner, who can reject them after merge.

- **Child views:** the side (facing right) and back views were edited from the approved `child-avatar-base.png` with an "everything else identical" prompt, then normalised to the base's 512×768 canvas, scale and feet baseline so swapping views does not shift the figure. A vision audit confirmed the same hat, hair, outfit and colours.
- **Pip flying:** edited from the approved `pip.png`, fitted into 512×512 with a margin so the wing tips are not clipped. Declared 256×256.
- **Where they appear:** the dock stage (side view walking toward the ship, flying Pip overhead) and the lighthouse panel (back view, looking out to sea). Children still choose an emoji avatar (`src/lib/avatars.ts`); these are the story character, not a selectable profile picture.
- Rights/provenance gate not cleared (decision 12).

| File                               | SHA-256                                                            |
| ---------------------------------- | ------------------------------------------------------------------ |
| `characters/child-avatar-side.png` | `e54cc1b650a15a0048b6a4ac5f169bdff754c222787a788ab651e6d417b766e7` |
| `characters/child-avatar-back.png` | `9e29f52b2db5b85219d0f7146b6fac82294aed3ac27364f31b4819eedcabafe8` |
| `characters/pip-flying.png`        | `409f6e2268d7ed7e30fdc5234541cee7d08088e9a556f01853ad825ff8372435` |

## Decision record — 2026-12-27: puzzle symbols and route-board tiles (delegated approval)

Built under the standing delegation (the owner asked to continue the list in order); not individually reviewed by the owner, who can reject them after merge.

- **Scope:** 47 choice icons and 6 route tiles = 53 images (`/assets/adventures/pirate/puzzles/`). Choices: compass N/E/S/W, Kraken tentacle moves, lock anchor/skull/cannon/compass, ship repair parts and tools, Kraken weak points and tools, temple glyph carvings, ruins relics and chest runes. The glyph meanings (day, night, danger, water, warmth) stay text because they are ideas, not objects.
- **Method:** generated as sheets in the style of an approved icon, cut apart deterministically (connected components, no halo), fitted to 192×192 RGBA and declared 64×64. The route tiles are full-bleed rounded squares that share one water background so they tile into a board.
- **Behaviour is unchanged:** puzzle answers, verification and the data sent to the browser are exactly what they were. The art is looked up by the puzzle's own keys (`puzzle.<puzzleKey>.<choice key lowercased>`, `route.<tile>`) and the text label stays on every control for accessibility and as the fallback when art is missing.
- Rights/provenance gate not cleared (decision 12).

| File                                      | SHA-256                                                            |
| ----------------------------------------- | ------------------------------------------------------------------ |
| `puzzles/compass-puzzle-n.png`            | `159de2eed42ec73e32d3ca07c77c70f26984e315de46307d9c7f0833126bebcf` |
| `puzzles/compass-puzzle-e.png`            | `4b71b431b7e89764ce833c371347d845360f7710f6c429935bd2d7f57bec8c70` |
| `puzzles/compass-puzzle-s.png`            | `395320d916c9fc6b850742077577a45c46ea04ac909eb0c272be1f57df560e30` |
| `puzzles/compass-puzzle-w.png`            | `4e8ca44b074207ef21de1610f61a4a8d8e6d6a484a216b8eb4fc737455c37924` |
| `puzzles/kraken-tentacles-coil.png`       | `bc9f6d3ac0a94d233091d9d212effd8cf779ba5ad4b7887b88140a241fd0a637` |
| `puzzles/kraken-tentacles-slam.png`       | `273731a4d7406691aca8bdd91428dee96cfdd61fd238b726d804d158f3c6865f` |
| `puzzles/kraken-tentacles-sweep.png`      | `b56468c7fb526c5aeb92bb0ddb23e3867aef0b65cc6c604fddc8932a36771749` |
| `puzzles/kraken-tentacles-snap.png`       | `006ac73a0b4060c542d86992ed7082abb5e02ca768551fe475d480c801efc06b` |
| `puzzles/treasure-lock-anchor.png`        | `ae2644d8a9ffddae82b3ca562e2717986e09730a1b718f4def3dfba1972806b6` |
| `puzzles/treasure-lock-skull.png`         | `0b269703f04fd6ec56dcefcc5027ecfafcf9929840563801fdd5b484a59d6e0d` |
| `puzzles/treasure-lock-cannon.png`        | `19da40efa7494719856aba3063fb55055c499c1cecd4259613761fa88a35b81a` |
| `puzzles/treasure-lock-compass.png`       | `8928b5381463cf8a8cef3537f77c650b33fe50403def34fdf4c74468dbdc2eb5` |
| `puzzles/repair-puzzle-hull.png`          | `a56783cb9112579278c75a0ca9bacdae755ae309a683d555f285c5f1ff4e7c9c` |
| `puzzles/repair-puzzle-mast.png`          | `05ad468f27acb89fcba016b959e69b7f674c0b15d546ff6b8e38578b07ab2b21` |
| `puzzles/repair-puzzle-sail.png`          | `e5e408950942069483bc4f59267fb2a6414f76bcf643142befde519bf14fc99e` |
| `puzzles/repair-puzzle-wheel.png`         | `2fdab6d0de4271964117f4943e5dbc34c1bdd1d61a353d3e21f4838ad1728229` |
| `puzzles/repair-puzzle-anchor.png`        | `41d333da60d326eaa0fb909a9fe4b47223253ac04e547eb11a70a690a02b061d` |
| `puzzles/repair-puzzle-hammer.png`        | `4823477424f833b9216ba8a4b1b15b78e556af1eb70725ff9d5d31a4688bc3e7` |
| `puzzles/repair-puzzle-needle.png`        | `5260a0595837260f262e486e2ae2962e9e6732ceb0ec3c4875dbcfa5664d3d47` |
| `puzzles/repair-puzzle-oil.png`           | `fa4fcf53a49b5cef0eb7ee684318c9e5555a845962a6503f92ecc6ef35278317` |
| `puzzles/repair-puzzle-saw.png`           | `71a7b18a6e3e403bf4e3901b11ce4b93bf3adaa6e2d953b0605ecaad64eafbb0` |
| `puzzles/repair-puzzle-wrench.png`        | `225321a94cdcc3856afda3e3f45578a72236f8d53596fd2b7e6d55d722ee079e` |
| `puzzles/kraken-weak-points-tentacle.png` | `e216db4420642f84d1e138c6b772b14598dc3148b3d33762a65cc2713f32c1a0` |
| `puzzles/kraken-weak-points-beak.png`     | `cf40c55088f70b8d9b2cfeb7099f62932d09efd931a1979660dd9f1688f03bb3` |
| `puzzles/kraken-weak-points-eye.png`      | `fc96c4d1b7d0d4bd8e22e889ed79097b43ee6b06243a35b906cf32e38040aafd` |
| `puzzles/kraken-weak-points-ink.png`      | `f1914dad96e7738647675eaa6e783a705fb911062b69fa6c535172c8a0a089c8` |
| `puzzles/kraken-weak-points-grip.png`     | `f0a6c29d2e3b572c43d947343dd343003a063c46d58471c5662d1ec4d290a1af` |
| `puzzles/kraken-weak-points-net.png`      | `f738f4851e9fac43b90619bc16d0741ab750097c753565e2f887579fa8393027` |
| `puzzles/kraken-weak-points-shield.png`   | `8d6749a4962cdcc54477a569728a59f6d538c5b101d2b696a5fc3312705b47e1` |
| `puzzles/kraken-weak-points-glass.png`    | `3c3baedc662bf9c55f89dc1004ce19f54124d5d336e012db7b7dda54d7f55490` |
| `puzzles/kraken-weak-points-lantern.png`  | `2be023e04f99be8dc160eaf0f1f1761360f911066d7700cd6c0ebe77dc79b541` |
| `puzzles/kraken-weak-points-hook.png`     | `1f71a44c883d8c5f84baf2754ef2ed414dea37e31c7e0d8deec52454752c6d0b` |
| `puzzles/temple-glyphs-sun.png`           | `a32b378f5882eee3a015248f553402f22fa6ea9174e575974bffd2bbcfb83063` |
| `puzzles/temple-glyphs-moon.png`          | `f9e437110fe73a8f0e0255a7de9f7d2e8967de844ce6ff502aabf2e720d78756` |
| `puzzles/temple-glyphs-snake.png`         | `78bfb8c20c58416c7970e6837b38c8675276e89c92bcf58947a8770d6296d090` |
| `puzzles/temple-glyphs-wave.png`          | `11b0f4fe356bab53fcea6abf9a5b860ec4335d04079af17024a74b740b55adc0` |
| `puzzles/temple-glyphs-flame.png`         | `94006cca11a03d857bf83ed373522fab5d45fdccc241591e363aa70d174c082e` |
| `puzzles/treasure-runes-star.png`         | `e10a2663ed8efb559e70c6307aa8587f7f462a2dca2982e545c81023c7630495` |
| `puzzles/treasure-runes-skull.png`        | `7fc802933b8a15d1655cdd3c52d708323deb3b2333b2478970910239a8c9854b` |
| `puzzles/treasure-runes-crown.png`        | `4aa02e23c5b3d04d59e36699a1d0a3463efd163a82fea848d096e4bee1e4f0e4` |
| `puzzles/treasure-runes-flame.png`        | `3cd2ad5fbdf6658a0c5d56eb4d2a0d606d614592105bc4092d021049aad25682` |
| `puzzles/treasure-runes-wave.png`         | `57d512fc65922f95939e578cee6bf273ce388ef2c15b0316513395382095c610` |
| `puzzles/route-water.png`                 | `8004ca1dd19e81db343420507b6e15ba7229ba3ad026bcb86d522746a7b3b77b` |
| `puzzles/route-trail.png`                 | `6e672fe715c079d27cfe44160dbb2d4ff896a1712653bb138a4d07353a5c2047` |
| `puzzles/route-rocks.png`                 | `32fd27318b9ac7220c31b4e2e9d9b4a7c6b12767785f6c47394d4b76fb6943ba` |
| `puzzles/route-start.png`                 | `3823a522ba6666f2a7bf062b93dd0379261754ae4580801627dc4932ebad6dbe` |
| `puzzles/route-goal.png`                  | `124f9f36b99d06d38d3d02f29ff82db607a922f8a8b2687d931b449434f250bb` |
| `puzzles/route-ship.png`                  | `05e75155f9dcff5a1ad78118b701bdfe07b10be35d92523d115a95f44312e3fc` |
| `puzzles/ruins-puzzle-idol.png`           | `373eab991a189bff87bef11ba67e6e5c7a9adb6379bd07fcecc813d0d9c21758` |
| `puzzles/ruins-puzzle-mask.png`           | `00be7053dc366b7ed53a383f45cb59fb627e6a87287c8a165d7e0d19409a6e10` |
| `puzzles/ruins-puzzle-key.png`            | `3b1fa192f4991e700b48e36714c583c16e60a48042846cf202016659bb8a68fd` |
| `puzzles/ruins-puzzle-statue.png`         | `f41ccba1c940b2dc42155f1db50875bc6251ec9a391abad2000f9118039872ab` |
| `puzzles/ruins-puzzle-bowl.png`           | `37636d37a63d1537aac770dfaf51a2e3bac1733a7ed973d30467fa3456f03ef1` |

## Decision record — 2026-12-27: sound effects and the map marker (delegated approval)

Built at the owner's request (2026-12-27) under the standing delegation; not individually reviewed by the owner, who can reject them after merge. This closes the last placeholder in the pirate manifest.

- **Sound effects:** six sounds (`tap`, `solved`, `oops`, `claim`, `purchase`, `fanfare`), each in `.ogg` and `.mp3`, 0.16–2.6 s, peaks about -6 dB. They are **synthesised from scratch** by `design/audio/generate-sfx.py` (sine/saw partials and filtered noise, fixed seed): no samples, recordings or third-party audio, so there is no third-party licence to track. Regenerate with that script. They are quiet, soft and never harsh (`oops` steps down gently). Nobody has listened to them yet: they were checked by spectrogram (structure, levels, no clipping) only, so the owner should do the first listen. Ambience was left out: nothing plays on its own, and a looping background sound would need its own off switch.
- **Where they play:** `tap` on puzzle choices, `solved`/`oops` on the server's verdict, `claim` when a chapter chest opens (`fanfare` for the last chapter), `purchase` after a successful buy. Sound stays off until the child turns it on; the preference is device-local. If a file cannot be loaded the player falls back to the old synthesised chime (`solved`/`oops`) or silence.
- **Marker:** `ui.marker` is a blank brass medallion with an empty parchment centre (192×192 RGBA, declared 64×64). The state (current ring, completed ring and tick, locked greyscale and padlock icon) is drawn by the app, not in the art. The prototype `marker.svg` is deleted.
- Rights/provenance gate not cleared for the marker image (decision 12). The sounds are original to this repository.

| File                 | SHA-256                                                            |
| -------------------- | ------------------------------------------------------------------ |
| `audio/claim.mp3`    | `c2d51aace2295c75170f7f5006f42bfaafe3aacd45029d3b97b79f691a9abcec` |
| `audio/claim.ogg`    | `d711213822dacf90bff9061d2446548045131fad24885c7f4c4f5ddde876fed0` |
| `audio/fanfare.mp3`  | `6e50bf51af472582f524835f9ef9b09fd83f59095756e0ec2d843394506f1ae7` |
| `audio/fanfare.ogg`  | `0bf1bbd3e2be87cc59c602ec60c75826b78d1cebdf9d2af5d65ce6f1724154a8` |
| `audio/oops.mp3`     | `167eaf3f657091b5d1c4ab03be9c449bf15d2fd1bbe5df89bc85f0bc49bbd640` |
| `audio/oops.ogg`     | `7d876b6a3ceaa04b9c54ff08ff8b192ce2b59c34212ebb50827063331de1f367` |
| `audio/purchase.mp3` | `0c1b427cc0ca6f0f40b430cbdb5a09ff48434440dff689588856efded6159a7a` |
| `audio/purchase.ogg` | `de239eab26a97aec89c97584d414102914382a7b2ed7f6bc252539575d50df2c` |
| `audio/solved.mp3`   | `d25ffd18b73792a9529484dd6345327cc18e6d9b39f15d92fed0a5693eee93ab` |
| `audio/solved.ogg`   | `2de194063ec14fc89ddd0a5973b0ccdf299aa971d00873186a2eacee77159984` |
| `audio/tap.mp3`      | `51f7757448df9504753eb200bde496a752f814922e666dc4bfb87f285969619e` |
| `audio/tap.ogg`      | `30f24aa3d18c9e4faef683c55661dc04fc59a399e6814d1c0a23b7203d88fd55` |
| `ui/marker.png`      | `0fa3e4181e8a9d2fe790c1fe477cf71ea8b96a3708ecfeef00c63e7d99af2e08` |

## Decision record — 2026-12-27: map HUD art from the owner's concept boards (delegated approval)

Built from the owner's two gameplay/island concept boards and the Pirate Crew screens (provided in chat, 2026-12-27). Approved by the assistant under the standing delegation; not individually reviewed by the owner, who can reject it after merge. Commercial-terms review is NOT cleared.

- **Logo sign (`ui.logo`):** the "CHORE QUESTS" wooden sign with the pirate hat, redrawn in the concept's style, with a **blank ribbon**. The app draws the quest pack's name on the ribbon (`Pirate Crew` for this pack), so a future pack (for example Space) supplies its own sign and name. Text baked into the art is the product name only (brand art); spelling was checked by eye.
- **Name:** the concept boards and the owner's message say "Chore Quests" (plural); the in-app logo, header and menu use it. Page titles, the web manifest and the brand wordmark in `public/brand` still say "Chore Quest" until the owner confirms the plural everywhere.
- **Menu icons (`ui.menu.*`, 10):** round wood-and-gold medallions: home port, map, quests, goals, crew, ship, inventory, rewards, badges, history. One per child-area link; a unit test derives the list from the nav links, so a new link needs art.
- **Status badges (`ui.status.*`) and stars (`ui.star.full|empty`):** completed check, current pin, locked padlock, side-mission scroll, gold and empty stars. The app picks the badge from data; the stars are counted by `islandStars` (a third of the main quests per star, the third only when the island is completed).
- Cut out from white-background sheets (PIL + scipy), 128x128 RGBA, shown at 64x64 or less. The logo is 880x750.

| File                         | SHA-256                                                            |
| ---------------------------- | ------------------------------------------------------------------ |
| `ui/logo.png`                | `56c0fdd9ff0fff3e4f34e14b1e10271b6d413974f4f34880bff5f507fd396872` |
| `ui/menu-badges.png`         | `50cc05766f388baee2339c727ca8024539728a5b0c2e08a5f663484ccfea5f98` |
| `ui/menu-crew.png`           | `db893df4d81d97bf5d8fbab6e03a17004b1dcbefe5c5f2617f9d88037e6fe712` |
| `ui/menu-goals.png`          | `8d925f65e86293cc2615a7b923a985576b728a696b378763203bd75752f1a582` |
| `ui/menu-history.png`        | `078cd396e7e831b7af2f1d4cbf0160884ac9b2a3ea0b2eca2ae4cf4aa000bff4` |
| `ui/menu-home-port.png`      | `6b9014432bf56a3535c36a45a0fd765daeef4e01ffb34693aba80e32bfe967b0` |
| `ui/menu-inventory.png`      | `68852b0b2775786719f0d9123a8effbbd099b87dfeec47650373b957a26f5403` |
| `ui/menu-map.png`            | `c1282ac7265d500ee48d66f52ecd430255dadaf3d460d9648f722096ff30240e` |
| `ui/menu-quests.png`         | `9def3c8512bb501173d08c01614431968ff06b8e9efbab87dd83505da482eac8` |
| `ui/menu-rewards.png`        | `63b33fc587bfb934dcff46901fbec0347cb1d1e2e9f5d79f86d997b826d8a4c9` |
| `ui/menu-ship.png`           | `7af86a27b586e0febfebbdfabe3c04c252bb8113b5406ed96555656f2da0d6d6` |
| `ui/status-completed.png`    | `87076fc403bd6ed56680d374e9245e6fe7571cb935d40c7fb31009b9d5148d6a` |
| `ui/status-current.png`      | `2f58d2de7e9ae0e97f440aefd1d842b4b1adf9770c41fa1602998ba48b2fa2f4` |
| `ui/status-locked.png`       | `d8fa08f38648f29a18cacd8b8642c49b72b92bdd5afaa57dbc2154cc824d54cb` |
| `ui/status-side-mission.png` | `7458aea16ca9131305a52ec52ab82a32a39187d5f88791e56f906f8dc3211cde` |
| `ui/star-full.png`           | `d2bc12a83dac316a941346be19007a0aa66a9b85328d206e34b6ce13b52e7143` |
| `ui/star-empty.png`          | `d6a16558f68b763dfeb81332d11da23dc5790be87dc442f9669f129aaf0ab355` |
