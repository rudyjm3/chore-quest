# Assets

- `shared/` — platform-wide images and icons (parent UI).
- `adventures/<theme>/` — per-theme artwork, organised by kind (`world-map`, `scenes`, `characters`, `ships`, `collectibles`, `ui`).

Every file here is referenced through an **asset manifest** (`src/game/themes/<theme>/manifest.ts`),
never by a hard-coded path in components.

Production art (`placeholder: false` in the manifest), owner-approved 2026-12-26/27:

- `adventures/pirate/world-map/map-world.png` — 3200×1800 ocean-only world map (`map.world`).
- `adventures/pirate/islands/<chapterKey>.png` — six 1024×1024 RGBA island markers
  (`island.<chapterKey>`), shared baseline at y=950. Locked/current/completed state is drawn by the app, never baked in.

Every other pirate asset is still a flat-colour prototype placeholder (`placeholder: true`) and must be
replaced before launch. See `design/ASSET_DECISIONS.md` and `design/asset-audit/PROVENANCE.md` for provenance.
