# Assets

- `shared/` — platform-wide images and icons (parent UI).
- `adventures/<theme>/` — per-theme artwork, organised by kind (`world-map`, `scenes`, `characters`, `ships`, `collectibles`, `ui`).

Every file here is referenced through an **asset manifest** (`src/game/themes/<theme>/manifest.ts`),
never by a hard-coded path in components.

Production art (`placeholder: false` in the manifest), owner-approved 2026-12-26/27 (ships, characters, Home Port scene and locations 2026-12-27):

- `adventures/pirate/world-map/map-world.png` — 3200×1800 ocean-only world map (`map.world`).
- `adventures/pirate/islands/<chapterKey>.png` — six 1024×1024 RGBA island markers
  (`island.<chapterKey>`), shared baseline at y=950. Locked/current/completed state is drawn by the app, never baked in.

- `adventures/pirate/ships/ship-<tier>.png` — five 640×480 RGBA ships (`ship.starter`, `explorer`, `voyager`,
  `captain`, `legendary`), displayed at 320×240. One shared rig, so one set of crew-camp slot anchors fits all.

- `adventures/pirate/characters/{captain,pip,child-avatar-base}.png` — three full-body 2x RGBA characters
  (`character.captain`, `character.pip`, `character.child-avatar-base`), displayed at 256×384 / 256×256 / 256×384.
  Neutral pose; Pip is shown on the Home Port hub, the Captain and avatar are not placed in any screen yet.
- `adventures/pirate/characters/{captain,pip}-{joyful,thinking,surprised}.png` — six expression variants (2x RGBA,
  `character.captain.<expression>`, `character.pip.<expression>`), same display sizes as the neutral poses. Pip's
  expression follows the dialogue situation (`pipExpressionAssetId` in `src/game/themes/pirate/dialogue.ts`).
- `adventures/pirate/scenes/home-port.webp` — 3200×1800 Home Port scene (`scene.home-port`, displayed at 1600×900), the hero
  banner on the Home Port hub. A banner, not a hotspot map.
- `adventures/pirate/locations/<key>.webp` — six 1760×1176 location illustrations (`location.crew-camp`, `dock`,
  `hidden-cove`, `lighthouse`, `quest-board`, `supply-shop`; displayed at 880×588). Used as hub card thumbnails and as the
  header image on each location page. `dock` has no page yet.

- `adventures/pirate/scenes/<chapterKey>.webp` — five more 3200×1800 chapter scenes (`scene.parrot-island`, `shipwreck-cove`, `skull-reef`,
  `whispering-jungle`, `treasure-island`), displayed at 1600×900, painted to the authored hotspot positions.

- `adventures/pirate/collectibles/*.png` (14) and `adventures/pirate/cosmetics/*.png` (5) — 192×192 RGBA item, cosmetic and upgrade icons displayed at 96×96
  (`item.*`, `cosmetic.*`, `upgrade.*`, including the new `item.magic-compass`).

- `adventures/pirate/achievements/*.png` (11) — 192×192 RGBA badge icons displayed at 96×96 (`achievement.*`), shown in the badge gallery.

- `adventures/pirate/ui/reward-chest-{closed,open}.png` — 512×512 RGBA chest sprites displayed at 256×256 (`ui.reward-chest-*`), used by the chapter reward and campaign-complete screens.

- `adventures/pirate/ships/ship-<tier>-sailing.webp` (5) — 12-frame sailing strips, 5760×360 (480×360 per frame), declared 3840×240 with `animation: sprite`, played by `SpriteStrip`.
- `adventures/pirate/overlays/worn-blackbeards-flag.png` — 600×400 RGBA, declared 150×100; id convention `worn.<iconKey>` overrides an item icon when it is drawn on the ship.

- `adventures/pirate/ui/nameplate.png` (998×300 RGBA, declared 499×150) — blank hanging sign, text drawn by `NamePlate`; `adventures/pirate/ui/fog.webp` (1200×800 WebP with alpha, declared 600×400) — mist drawn by `FogBank` over locked islands and locked chapters.

- `adventures/pirate/characters/child-avatar-{side,back}.png` (512×768 RGBA, the base's canvas and baseline) and `pip-flying.png` (512×512 RGBA) — used on the dock and lighthouse pages.

- `adventures/pirate/puzzles/<puzzleKey>-<choice>.png` and `route-<tile>.png` (192×192 RGBA, declared 64×64) — puzzle choice icons and route-board tiles, resolved by `puzzle.<puzzleKey>.<choice>` and `route.<tile>` ids; text labels remain on every control.

Every other pirate asset (the map marker) is still a flat-colour prototype placeholder (`placeholder: true`) and must be
replaced before launch. See `design/ASSET_DECISIONS.md` and `design/asset-audit/PROVENANCE.md` for provenance.

Brand art (wordmark, emblem, PWA icons) is not theme art and lives in `public/brand/`, described by `src/lib/brand-assets.ts`, with the app icon files in `src/app/` (`icon.png`, `apple-icon.png`, `favicon.ico`).
