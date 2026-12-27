# Pirate Adventure — The Lost Treasure of Blackbeard Bay

Theme key: `pirate`. Source of truth: `src/game/themes/pirate/`. All numbers below are configuration.

## World map

The map (`/child/adventure`) draws the `map.world` ocean image, one decorative island per chapter (`island.<chapterKey>` in the asset
manifest, baseline anchored on the chapter's `mapMarker`), then the interactive markers. Islands are about 15% of the map width,
dimmed with CSS when the chapter is locked, and never carry state or labels in the art. `mapMarker` positions keep every island inside
the frame with a 3% margin (Treasure Island is at 86, 26).

## Chapters

| #   | Key                 | Location          | Status   | Unlock                                                                    | Completion                                      | Reward                                          |
| --- | ------------------- | ----------------- | -------- | ------------------------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------- |
| 1   | `home-port`         | Home Port         | PLAYABLE | always                                                                    | quest `prepare-the-ship`                        | 50 coins, 100 XP, 1 map fragment                |
| 2   | `parrot-island`     | Parrot Island     | PLAYABLE | Home Port completed **and** 3 × `supply-crate`                            | quest `recover-the-compass`                     | 75 coins, 150 XP, 1 map fragment                |
| 3   | `shipwreck-cove`    | Shipwreck Cove    | PLAYABLE | Parrot Island completed **and** 1 × `ship-explorer`                       | quest `salvage-the-wreck`                       | 100 coins, 200 XP, 1 map fragment               |
| 4   | `skull-reef`        | Skull Reef        | PLAYABLE | Shipwreck Cove completed **and** 1 × `ship-voyager`                       | quests `navigate-the-reef`, `defeat-the-kraken` | 175 coins, 250 XP, 1 map fragment               |
| 5   | `whispering-jungle` | Whispering Jungle | PLAYABLE | Skull Reef completed                                                      | quests `follow-the-clues`, `open-the-temple`    | 200 coins, 300 XP, 1 map fragment               |
| 6   | `treasure-island`   | Treasure Island   | PLAYABLE | Whispering Jungle completed, 5 map fragments **and** 1 × `ship-legendary` | quest `find-the-treasure`                       | 1000 coins, 2000 XP, 1 fragment, treasure, flag |

Six chapters → six map fragments. After completing chapters 1 and 2 and claiming both rewards the child
holds two of six (integration-tested).

## Home Port (chapter 1)

Locations: the Captain (NPC), your starter ship (harbor), Quest Board, Supply Shop, Crew Camp,
Lighthouse, Hidden Cove.

- **Main quest `prepare-the-ship`** — objective `collect-supplies`: 3 approved activities (any category),
  each grants 1 `supply-crate`. Quest reward 20 coins / 40 XP. Completing it completes the chapter; the 3
  crates plus the completed chapter unlock Parrot Island ("set sail").
- **Side mission `tidy-the-camp`** — complete one routine → 15 coins, 25 XP, `cosmetic-captain-hat`.
  Optional; never blocks progression.

## Parrot Island (chapter 2)

Locations: Pip the Parrot (NPC), Feather Grove (quest board), Compass Shrine (puzzle), Sunny Beach.

- **Main quest `recover-the-compass`**
  1. `collect-feathers`: 4 approved activities → 4 × `compass-feather`.
  2. `solve-compass-puzzle` (requires objective 1): solve `compass-puzzle`.
     Reward 30 coins / 60 XP / `magic-compass`. Completes the chapter; chapter reward adds the second map
     fragment and Shipwreck Cove unlocks.
- **Puzzle `compass-puzzle`** — type `sequence-match`, symbols N E S W, answer N → E → S → W, hint from Pip.
  Puzzle reward 10 coins / 20 XP.

### Parrot Island scene (feather grove, compass shrine)

Each chapter scene lists its locations. A `quest-board` location with a `questKey` and a `puzzle` location with a `puzzleKey` are links to
`/child/adventure/<chapterKey>/<locationKey>` (ADR 0015); the other kinds stay labels.

- **Feather Grove** shows the quest card for `recover-the-compass` and a row of round slots, one per compass feather (`currentCount` of
  `targetCount` of the `collect-feathers` objective). Only this child's progress is shown; finishing chores fills slots.
- **Compass Shrine** shows "not ready yet" with the first unfinished objective until the feathers are collected, then the puzzle. The browser
  receives only `symbols` and `hint` (the verifier's `toClientView`), never the answer. Wrong attempts get one vague line, never which symbols or
  positions were right.
- **Feedback**: a needle dial spins when the server says "solved" and wobbles on a wrong attempt; a sound toggle (off by default, remembered on
  this device only) plays a short synthesised chime. All of it is CSS/SVG and client-only (ADR 0016) and is switched off by `prefers-reduced-motion`.

### Puzzle wrong-answer backoff

All Pirate Adventure puzzles use the same child-friendly backoff (ADR 0024): the first three
consecutive wrong answers have no wait, then waits increase through 2, 4, 8 and 16 seconds to a
30-second cap. The sequence resets after 15 minutes without a wrong answer. Blocked submissions are
not checked or stored, and solving the puzzle clears its backoff state.

## Shipwreck Cove (chapter 3, ADR 0019)

Unlock: Parrot Island completed **and** one `ship-explorer` (150 coins, sold once Parrot Island is completed, so there is no cycle). Buying the
ship re-evaluates unlocks in the same purchase. The map's locked screen names the missing ship. Children who unlocked the cove while it was a
placeholder keep it without the ship (unlocks are never revoked).

Locations: Salvage Yard (quest board for the main quest), Tide Pools (quest board for the side quest), The Wreck (puzzle, gated), Quiet Lagoon.

- **Main quest `salvage-the-wreck`** (50 coins / 100 XP), three objectives that run side by side:
  1. `gather-planks`: 4 approved activities of any category, each grants 1 `salvage-plank`.
  2. `gather-rope`: 3 approved activities of any category, each grants 1 `rope-coil`. A completion feeds the first
     objective that accepts it, so planks fill first and rope next (a household with only plain chores can finish); routine runs count like any other approved activity, as they already did for planks.
  3. `repair-the-ship`: solve `repair-puzzle`.
- **Side mission `tide-pool-treasures`** (15 coins / 25 XP): 2 approved `HELPING` or `PET_CARE` activities. Optional.
- **The Wreck** needs the child to **hold 4 `salvage-plank`** (`requiresItemKey` + `requiresItemQuantity`). Salvage is only held, never spent: there
  is no inventory debit path. The server checks it on every submit under the child lock; the page shows "needs 4 × Salvage Plank (N more)".
- **Puzzle `repair-puzzle`**: type `pair-match`, five damaged parts to five tools (120 possible answers), reward 25 coins / 50 XP. The browser gets parts, tools
  and the hint; tools are listed by key so their order does not follow the answer. Wrong attempts get the same vague line as the compass puzzle.
- Chapter reward 100 coins / 200 XP / 1 map fragment. Completing the chapter does **not** unlock Skull Reef by itself any more: that also needs the voyager ship (below). Achievement **Master Shipwright** (30 coins / 60 XP) is awarded for the repair puzzle (ADR 0020).
- **Economy check** (integration tests): by the time Parrot Island completes a child who bought no cosmetics holds 210 coins (price 150), 285 after
  claiming the Parrot Island reward. After the explorer (135 left), the minimum cove (7 chores) completes with 315 coins and 415 once its reward is claimed:
  the 400-coin voyager is affordable with 15 to spare (ADR 0020).
- Art is placeholder SVG (`salvage-plank`, `rope-coil`, the cove scene) through the manifest.

## Skull Reef (chapter 4, ADR 0020)

Unlock: Shipwreck Cove completed **and** one `ship-voyager` (400 coins, sold once the cove is completed, so there is no cycle). Buying it unlocks the chapter in
the same purchase. The map's locked screen lists what is missing ("Finish shipwreck cove · Need Voyager Ship"). Children whose Skull Reef was already unlocked
(it opened on the cove alone while it was a placeholder) keep it and get their quest rows through the ensure step.

Locations: Quest Board (chart quest), Reef Chart Table (puzzle, gated), Kraken Watch (quest board for the Kraken quest), Tentacle Rocks, Kraken's Lair and
Whirlpool Gate (one Kraken stage each), Coral Shallows (side quest), Bone Wreck (decorative).

- **Main quest `navigate-the-reef`** (40 coins / 80 XP): `collect-chart-pieces` (5 approved activities of any category, each grants 1 `chart-piece`), then
  `chart-the-course` (solve `reef-chart-puzzle`; the table opens only while the child holds the 5 pieces, so no objective chain is needed, as at the wreck).
- **Main quest `defeat-the-kraken`** (100 coins / 120 XP, 1 `kraken-tooth`; `requiresQuestKey: navigate-the-reef`): three `COMPLETE_PUZZLE` objectives, each
  with `requiresObjectiveKey` on the one before: `kraken-tentacles` (`sequence-match`, 10 coins), `kraken-weak-points` (`pair-match`, 15 coins) and
  `kraken-escape` (`route-plan`, 20 coins). No new objective type, no reward path of its own and **no cost**: nothing is spent and no inventory debit exists. A stage
  of the Kraken quest cannot be solved before the chart quest is finished or out of order; the server refuses it and writes no attempt row.
- **Side mission `reef-scavengers`** (20 coins / 30 XP): 2 approved `HYGIENE` or `SCHOOL` activities. Optional.
- **Reef Chart Table** needs the child to hold 5 `chart-piece` (held, never consumed). **Puzzle `reef-chart-puzzle`** (`route-plan`, 5 x 5, 20 coins / 40 XP) and the
  6 x 6 `kraken-escape` board both have a blocked straight route.
- Chapter reward 175 coins / 250 XP / 1 map fragment; both main quests complete the chapter. Achievements Reef Navigator (chart puzzle) and Kraken Slayer (escape puzzle) pay 50 coins each (ADR 0022). Whispering Jungle then unlocks.
- Art is placeholder SVG (`chart-piece`, `kraken-tooth`, the reef scene) through the manifest.

## Whispering Jungle (chapter 5, ADR 0021)

Unlock: Skull Reef completed. **No ship gate**: the 800-coin `ship-captain` is out of economic reach, so it stays an optional shop purchase (needs Skull Reef completed) and nothing in progression requires it. A child who buys only the explorer and the voyager holds 520 coins after the reef once ADR 0022 raised its rewards (330 before).

Locations: Quest Board (artifact quest), Ancient Ruins (puzzle, needs all three artifacts), Temple Watch (quest board for the temple quest), Glyph Wall and Vine Maze
(one temple step each), Explorers' Camp (side quest), Waterfall (decorative).

- **Main quest `follow-the-clues`** (70 coins / 100 XP): `find-the-idol`, `find-the-mask`, `find-the-key` (each 2 approved activities of any category, chained with `requiresObjectiveKey`;
  each grants one artifact: `jade-idol`, `stone-mask`, `sun-key`, `maxQuantity` 1), then `read-the-ruins` (solve `ruins-puzzle`). The engine grants per unit of progress, so an artifact
  appears on the **first** chore of its search and the second finishes the objective.
- **Ancient Ruins** need the child to hold **all three artifacts at once** (`requiresItems`). They are only held, never spent; the page names what is still missing.
- **Puzzle `ruins-puzzle`** (`clue-order`, five things, six clues with exactly one solution, 25 coins / 50 XP): put the jade idol, stone mask, sun key, serpent statue and water bowl in order from the clues.
  The browser gets the things (sorted by key), the clue sentences and the hint; the order is never stored or sent.
- **Main quest `open-the-temple`** (110 coins / 140 XP, `requiresQuestKey: follow-the-clues`): `temple-glyphs` (`pair-match`, 20 coins) then `temple-maze` (`route-plan` 7 x 7, 25 coins), chained.
  A temple step cannot be solved before the clue quest is finished or out of order (the locked-quest rule from ADR 0020).
- **Side mission `jungle-explorers`** (20 coins / 30 XP): complete two routines. Optional.
- Chapter reward 200 coins / 300 XP / 1 map fragment; both main quests complete it. The child's fifth map fragment arrives with the claim. Achievements Clue Reader (ruins puzzle) and Temple Explorer (maze) pay 50 coins each.
  After the claim a child holds **1,100 coins** (minimum path, explorer and voyager bought), enough for the 1,000-coin legendary ship that Treasure Island needs.
- Art is placeholder SVG (`jade-idol`, `stone-mask`, `sun-key`, the jungle scene) through the manifest.

## Treasure Island (chapter 6, ADR 0022)

Unlock: Whispering Jungle completed, **5 map fragments** (the fifth arrives with the jungle reward claim) **and one `ship-legendary`** (tier 5, the best ship; 1,000 coins, sold once the jungle is completed,
needs no other ship). Buying it unlocks the island in the same purchase; the map's locked screen names what is missing. Children who had the placeholder unlocked keep it without the ship.

Locations: Quest Board, Dig Site (stage 1, needs 5 map fragments held), Chest Cave (stage 2), Trap Tunnel (stage 3), Lookout (decorative).

- **Main quest `find-the-treasure`** (100 coins / 200 XP): `dig-deep` (6 approved activities of any category), then three chained puzzle stages: `treasure-lock` (`sequence-match`, 30 coins; the hint
  recites the whole pattern), `treasure-runes` (`clue-order`, five runes, six clues, 30 coins) and `treasure-traps` (`route-plan` 8 x 8, 40 coins). No cost; nothing is spent.
- **Finale reward** (chapter reward): **1,000 coins, 2,000 XP, the sixth map fragment, `blackbeards-treasure`** (LEGENDARY collectible) **and `cosmetic-blackbeards-flag`** (wearable in the new crew-camp `flag` slot,
  not for sale). Achievement **Legend of Blackbeard Bay** (200 XP) for completing the chapter.
- **Campaign complete:** when every chapter is COMPLETED the map shows an "Adventure complete!" card (display only, not stored) and the child's parents get one notification, "{display name} finished
  {adventure title}!" (`ADVENTURE_COMPLETED`, deduplicated per child and adventure).

## Economy

- Drip: every approved activity while the adventure is active gives 5 coins and 10 XP.
- Level thresholds (XP): 100, 250, 500, 900, 1400, 2000, 2800, 3800, 5000.
- Items: resources (`supply-crate`, `compass-feather`, `salvage-plank`, `rope-coil`, `chart-piece`), collectibles (`map-fragment` max 6, `magic-compass`, `kraken-tooth`, the artifacts `jade-idol`, `stone-mask`, `sun-key`,
  `gold-doubloon` display-only), ships (`ship-starter` granted at start; explorer 150c, voyager 400c,
  captain 800c, legendary 1000c, each gated by a chapter), upgrades (`upgrade-patched-sail` 40c,
  `upgrade-parrot-perch` 90c, `upgrade-brass-cannon` 200c), cosmetics (`cosmetic-captain-hat` 60c).
  Purchases go through `purchaseItem` (idempotent, never overdraws). The child **Supply shop** (`/child/supplies`) lists every item with a
  `costCoins`, with states _available_, _can't afford_, _locked_ (ship tier / required item / chapter) and _already have the maximum_; the same
  rules are enforced again on the server (ADR 0012). The **Treasure chest** (`/child/inventory`) shows owned items grouped by type, read-only.
- Achievements: Deckhand (1 approved activity), Able Seaman (10), Ship Shape (1 routine), Anchors Aweigh
  (Home Port complete), True North (compass puzzle), Master Shipwright (repair puzzle).

## Art direction (reference)

Polished colourful 2.5D/3D-cartoon illustration, tropical pirate environments, wooden/parchment UI, big
readable markers, friendly characters, clear distinction between playable locations and decoration. The approved direction, production palette, camera and export rules are in [`../../design/PRODUCTION_VISUAL_STYLE_GUIDE.md`](../../design/PRODUCTION_VISUAL_STYLE_GUIDE.md). The world map, island markers, ships, characters (with Captain/Pip expressions), the Home Port scene and the six location illustrations are production art; the remaining scenes and items are flat-colour placeholders flagged `placeholder: true`.

## Home Port scene: design note and status

Phase 4 delivered the supply shop and the treasure chest, and the Home Port slice built the rest (all at `/child/port`, reachable from "More"):
quest board ✅, crew camp ✅ (ADR 0013), lighthouse ✅, Pip dialogue ✅ and hidden cove ✅ (ADR 0014), with production art for the Home Port scene (hub banner) and each location (card thumbnail and page header) through the manifest; Pip's portrait on the hub follows the dialogue situation (greeting joyful, quest-complete surprised, low-supplies thinking). The `dock` illustration has no page yet.
Differences from the original note: the lighthouse allows one look per household-local day (`state.lighthouse.lastLookDate`, ADR 0017: the hint appears after the look); the quest board opens a detail dialog per quest (ADR 0018) and the crew camp shows a ship scene that draws the child's highest owned ship tier (production art for all five tiers, one shared set of slot anchors);
the cove requires a `map-fragment` and rewards the `cove-pearl` collectible; Pip's line rotates by household-local date and appears on the hub.

- **Quest board.** Read-only list of the chapter's `ACTIVE` quests and their objectives from `getAdventureState` (title, progress `current/target`,
  reward preview). No new tables. A "Quest details" button on each card opens a dialog (loaded on first tap) with the description, every step with its progress, the reward and the location the quest belongs to (linked when that location has a page); progress comes only from the engine (ADR 0018).
- **Crew camp (cosmetic equip/unequip).** Selection lives in `child_adventure_progress.state` as `{ equipped: { head?: itemKey, sail?: itemKey, deck?: itemKey } }`
  validated by a Zod schema in `src/game/schemas`. A service action (`equipCosmetic`) locks the child row, checks the child owns the item and the slot
  matches `config.slot`, then writes the small state. It is never read for rewards or progress; animation state (bobbing, hover) stays in
  client-only Zustand.
- **Lighthouse.** A once-per-day "look out to sea" interaction that surfaces the next unlock hint for the current chapter; the text is read-only
  chapter config (`hint`), the daily limit is the small `lighthouse.lastLookDate` state key written by `lookOutFromLighthouse` (ADR 0017).
- **Hidden cove.** Gated by a collectible (`requiresItemKey`, reusing ADR 0012 rules); the first visit grants a small one-time
  reward through `grantItem` with a `sourceKey` per child and cove (implemented under ADR 0014).
- **Pip dialogue.** Static, theme-authored lines keyed by situation (`greeting`, `quest-complete`, `low-supplies`), selected by pure functions over engine state.
  No free text, no external services, no child data.
- All artwork continues to go through the asset manifest with placeholders.

## Reward moments

- **Chapter reward:** a completed, unclaimed chapter shows `RewardChest` (tap "Open the chest"). It calls `claimChapterRewardAction`, which is idempotent per chapter, then shows the open chest, confetti and the reward chips. The screen is presentation only; amounts come from the chapter config and are granted by the service.
- **Campaign complete:** `/child/adventure` shows an open-chest celebration. Both use the theme-neutral `CelebrationStage`; the pirate colours come from `ART_FRAMES.pirate` in `src/features/adventures/art-frames.ts`.
- **Crew-camp ship:** draws the highest owned tier with its 12-frame sailing strip (`ship.<tier>.sailing`, falls back to the still). Worn items are drawn on the hull at each slot's `overlay` anchor; art comes from `worn.<iconKey>` or else the item icon, and slots without an overlay show icon tiles.
- **Dock** (`/child/port/dock`): shows the child's highest ship on a nameplate (`{childName}'s {ship name}`, drawn by the app) with its sailing animation, "Set sail" (to the map) and "Dress the ship" (crew camp) links, and the cheapest ship not yet owned with its shop availability. Read-only.
- **Fog:** locked chapters are veiled with `ui.fog` on the world map and on the locked chapter page; the islands underneath stay dimmed.
- **Puzzle art:** each sequence symbol, pair-match part/tool and clue-order item shows a theme icon found by `puzzle.<puzzleKey>.<lowercased key>`; route boards draw `route.water|trail|rocks|start|goal|ship` tiles. Art is optional per choice and never part of what the server verifies; labels stay on every control.
- **Sound:** six short effects (`tap`, `solved`, `oops`, `claim`, `purchase`, `fanfare`) from the theme manifest's `sounds` list. Off until the child turns it on; the choice is device-local. `solved`/`oops` follow the server's verdict, `tap` follows a choice, `claim`/`fanfare` the chapter chest (fanfare for the last chapter), `purchase` a successful buy.
- **Island stars and progress:** each island's plate on the world map shows up to three stars: a third of the island's main quests per star, and the third star only once the island is completed. Locked islands show none. The island-progress card beside the map shows the current island's main quests done out of total, its completion reward, and the map pieces held out of the number the last island needs.
- **Island page:** each place on an island scene is a round badge with its name. A place that belongs to a quest (directly, or through the puzzle it hosts) shows that quest's state: blue pin (in progress), green check (finished), padlock (locked), scroll with a red mark (side mission). Places with no quest (people, the harbour) use the blank medallion. The child's own ship rests in the water of every island that has open water (`ART_FRAMES.pirate.dockedShip`; the jungle has none), sways, and plays its sailing strip. The island-progress card sits beside the scene.
