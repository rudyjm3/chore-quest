# Pirate Adventure production visual style guide

Status: implementation-ready specification for asset generation and integration. Owner approval is still required in `ASSET_DECISIONS.md`.

## 1. Authority and scope

The visual authority is `reference/parrot-island-approved-reference.png` (1536×1024; SHA-256 `42d41ad4a6a77e52f7af5cb8545b20d58eb521e063decd14f91d67970acd3e9d`). Its look applies to all six Pirate Adventure chapters.

This guide controls **visual style**, not gameplay. Current theme data, manifest ids, chapter locations, currencies and rewards remain authoritative. Do not reproduce mock content from the board: there is no gem currency or coin mini-game, Parrot Island collects four compass feathers, and the app renders text, counters, markers and controls.

## 2. Art direction in one sentence

Bright, high-key, hand-painted 2.5D cartoon adventure art with tropical turquoise water, warm sand and wood, lush rounded foliage, friendly expressive characters, dark-brown illustrated edges and glossy gold reward accents—adventurous, readable and never frightening.

## 3. Production palette

These are working production colors sampled/approximated from the approved reference. Artists may vary local values for depth, but the dominant balance must remain turquoise + leaf green + warm parchment/wood + gold.

| Role                | Hex       | Use                                                                 |
| ------------------- | --------- | ------------------------------------------------------------------- |
| Sea highlight       | `#84DEDA` | Shallow water, foam-adjacent light                                  |
| Sea primary         | `#2DCADE` | Main tropical water field                                           |
| Sea mid             | `#1D97BE` | Wave bands and depth transition                                     |
| Sea deep            | `#1D6C9A` | Deep water and cool shadow; never a navy full-screen wash           |
| Leaf light          | `#78BF9F` | Sunlit tropical leaves and cool vegetation highlights               |
| Leaf primary        | `#376626` | Main foliage mass                                                   |
| Leaf shadow         | `#2E4534` | Foliage depth; avoid near-black clumps                              |
| Sand light          | `#FBD97F` | Beaches, warm highlights                                            |
| Parchment           | `#EDE0B7` | Cards, banners and light neutral surfaces                           |
| Parchment highlight | `#F0F1D8` | Inner panels and readable text zones                                |
| Gold light          | `#F5C259` | Coins, stars, reward glints                                         |
| Gold shadow         | `#D7A04E` | Gold volume and borders                                             |
| Wood light          | `#BB6922` | Sunlit wood and orange trim                                         |
| Wood primary        | `#733814` | Frames, docks, hulls                                                |
| Wood dark           | `#603216` | Frame depth and illustrated outlines                                |
| Ink                 | `#2A1B17` | Text and strongest object contours                                  |
| Danger/accent red   | `#9C3613` | Sparse pirate accents, warning details                              |
| Success green       | `#46A918` | Primary success/check/action state; ensure accessible text contrast |

The existing `.theme-child` tokens in `src/app/globals.css` are the application UI baseline. Asset colors should harmonize with them; this guide does not authorize a code token change.

## 4. Rendering language

- **Medium:** polished digital painting/3D-cartoon hybrid; hand-painted texture over simple rounded forms.
- **Shape language:** broad curves, chunky silhouettes and oversized readable props. Avoid needle-thin details at gameplay scale.
- **Edges:** important props, icons, characters and UI ornaments use dark warm-brown contours. Use an apparent stroke of about 2–3% of the object's width, tapering around highlights. Environmental forms use painted edges rather than a uniform comic outline.
- **Shading:** soft three-value modeling (light, local color, warm/cool shadow) with selective glossy highlights. Avoid photoreal materials, hard ray-traced reflections or muddy airbrush gradients.
- **Texture:** enough grain, wood, leaf and stone variation to feel illustrated, but no high-frequency noise that becomes shimmer on mobile.
- **Depth:** overlap, atmospheric color shift and soft contact shadows. Do not blur the whole background or use cinematic depth of field.
- **Mood:** playful mystery. Skull, reef and Kraken imagery can be dramatic but must stay rounded, colorful and non-gory.

## 5. Camera, perspective and composition

### World map and island markers

- Elevated three-quarter view, approximately 35–45° downward.
- One shared camera, horizon logic, light direction, scale and ground line for all six island markers.
- Markers use equal transparent canvases and align to one baseline; no nameplates, labels, locks or progress states in the art.
- Preserve a clear silhouette at 96–160 px display size.

### Chapter scenes

- Master composition: 16:9, authored at 3200×1800 and registered at 1600×900 display size.
- Keep critical landmarks and all interactive targets inside the center 90% of the frame. Keep faces, quest props and entrances inside the center 80% where possible so mobile crops remain safe.
- Reserve the outer 5% for nonessential water, sky, foliage or terrain.
- Provide a readable foreground/midground/background hierarchy; important locations must not be hidden by decorative foliage.
- No baked characters unless the manifest entry explicitly calls for a fixed background character. Prefer separate sprites.
- No text, currency, quest cards, speech bubbles, markers, buttons, logos or status badges.
- Existing hotspot positions may be retuned once after final composition approval; record the final coordinates before integration closes.

### Lighting

- High-key tropical daylight from upper-left/front-left.
- Warm sunlit surfaces; cool turquoise/blue environmental shadows.
- Soft contact shadows directly below props and characters.
- No dark vignette, heavy fog over playable areas, night treatment or horror lighting unless a later chapter-specific brief is approved.

## 6. Materials

| Material  | Treatment                                                                                              |
| --------- | ------------------------------------------------------------------------------------------------------ |
| Water     | Saturated turquoise, broad painted wave bands, white foam at shore/rocks, deeper blue only for depth   |
| Sand      | Warm yellow-cream with soft peach/brown shadow; clean playable contrast                                |
| Wood      | Honey/orange highlights, reddish-brown body, dark-brown seams; chunky planks and rope joins            |
| Parchment | Cream center, warm ochre edge, subtle fiber/mottle; never grey or dirty                                |
| Gold      | Orange-gold body, pale yellow highlight and small white glint; readable at icon size                   |
| Stone     | Warm neutral grey with moss/green bounce; rounded chips, no photoreal rubble                           |
| Foliage   | Layered rounded leaf clusters, yellow-green sun edges, deep green interiors; avoid black shadow masses |
| Rope      | Warm tan with simplified twist marks; minimum line weight must survive 48 px display                   |

## 7. Characters

- Child-friendly proportions: roughly 2.5–3.5 heads tall, large head and hands, compact torso, readable pose.
- Eyes and mouth remain legible at 96–128 px. Expressions are broad but not manic.
- **Pip:** round head and body, large friendly eyes, bright red/orange/yellow plumage with blue wing accents, black pirate hat with a simple skull mark. Produce perched and flying poses plus happy, concerned and celebrating expressions.
- **Captain:** sturdy, warm and trustworthy rather than intimidating; clear face, large hands, readable coat/hat silhouette.
- Transparent canvas, clean alpha, no speech bubble or scene background. Character lighting must match upper-left tropical daylight.

## 8. Ships and wearable rig

Produce `ship.starter`, `ship.explorer`, `ship.voyager`, `ship.captain` and `ship.legendary` as one family:

- 640×480 minimum export, transparent PNG or lossless WebP; same camera, waterline, scale, mast position and overall bounding box.
- Port/starboard orientation must be identical across tiers.
- Keep hull, sail, flag mount and visible deck structurally consistent. Tier upgrades add trim and detail without relocating attachment geometry.
- Deliver fixed normalized anchors for `head`, `sail`, `deck` and `flag` measured from the final art. Do not infer anchors from the prototype set.
- Keep 5% transparent padding and clean alpha; no water splash baked into the ship unless every tier shares the same footprint.
- Verify each whole ship at 160×120 and each wearable overlay at its smallest app size.

## 9. UI and typography

The application should continue to render functional UI in HTML/CSS. Illustrated UI may supply optional frames or decorative pieces only.

- Parchment cards with warm wood/rope framing, rounded corners and generous inner padding.
- Primary child action: saturated green, light highlight, dark-green/brown edge, white or near-white label with WCAG-compliant contrast.
- Reward surfaces use gold accents sparingly; blue is reserved for XP/information, not a third currency.
- Headings: bold, condensed or slab-like display lettering with soft irregularity; body copy: highly legible sans/serif already chosen by the app. Never rasterize live text into art.
- Minimum interactive target remains 44×44 CSS px. Art must not imply a control that does not exist.

## 10. Chapter briefs

| Chapter           | Visual brief                                                                                        | Avoid                                                                                       |
| ----------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Home Port         | Bright welcoming harbor, docks, supply areas, lighthouse, crew camp and hidden cove; busy but safe  | Dark tavern mood, baked child/Pip if separate sprites are available                         |
| Parrot Island     | Follow the approved sandy island: waterfall peak, lookout tower, huts, ruins, skull cave and dock   | Giant parrot-head rock, steep dark jungle cliff, baked mock UI                              |
| Shipwreck Cove    | Sunlit salvage adventure, broken hulls, tide pools and repair spaces with clear paths               | Disaster realism, sharp debris, storm darkness                                              |
| Skull Reef        | Turquoise reef, rounded bone/rock motifs and a colorful stylized Kraken presence                    | Horror, gore, near-black sea, realistic tentacles                                           |
| Whispering Jungle | Lush layered canopy, warm ruins, artifacts and shafts of daylight                                   | Muddy monochrome green, unreadable shadow, culturally specific sacred motifs without review |
| Treasure Island   | Golden late-day warmth while retaining high-key readability; dig site, cave and triumphant treasure | Dark cave dominating the whole scene, casino-like gold overload                             |

## 11. Export and naming contract

- Scene/world backgrounds: 3200×1800 production master; delivery WebP quality 85–92 plus source master. Opaque JPG is acceptable only for full scenes when artifacting is not visible.
- Island markers and ships: transparent PNG/lossless WebP at 2× display size.
- Items, cosmetics and achievement icons: 192×192 export for 96×96 display; readable at 48×48.
- Characters: transparent 512×512 or larger per pose.
- Keep every manifest id stable. Convert dots to hyphens for filenames, for example `ship.voyager` → `ship-voyager.png`.
- Clean alpha only: no matte halo, isolated pixels, partial-canvas haze or clipped shadow.
- Include provenance per file: source/model or artist, generation date, prompt/brief version, edits, licence/terms and reviewer.
- Prototype and production files must live in separate directories. Never overwrite incoming originals.

## 12. Generation brief template

Use this structure for each generated asset:

> Create a production game asset for Chore Quests, Pirate Adventure. Bright high-key hand-painted 2.5D cartoon style; tropical turquoise, warm sand, honey wood, lush rounded foliage and dark-brown illustrated edges; friendly and readable for children; upper-left daylight; no photorealism, horror or dark vignette. Asset: [manifest id and subject]. Camera/canvas: [category rule]. Composition: [landmarks and hotspot safe zones]. Export: [dimensions/alpha]. No text, logo, HUD, speech bubble, marker, lock, counter or baked character unless explicitly requested. Match `PRODUCTION_VISUAL_STYLE_GUIDE.md` and the approved Parrot Island reference; do not copy mock gameplay content.

Generate one category at a time. Review the first asset in each category before producing the rest so camera, line weight and lighting can be locked.

## 13. Acceptance checklist

An asset is production-ready only when all answers are yes:

- Matches the approved high-key turquoise/warm palette and upper-left lighting.
- Matches the category's camera, scale, canvas and baseline.
- Contains no baked UI, text, status or unrelated mock content.
- Important content survives 16:9 responsive crops and minimum display size.
- Alpha is clean; no specks, halos, clipped edges or semi-transparent matte.
- Manifest id, filename, dimensions and alt-text intent are documented.
- Hotspots or wearable anchors have been measured against the final export where applicable.
- Provenance and rights-review fields are complete.
- Owner/art reviewer has approved the asset before `placeholder` is changed to `false`.
