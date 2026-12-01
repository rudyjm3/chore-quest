# ChatGPT inline-image recovery

Recovery date: 2026-12-01

This record supplements the two text imports in this directory. The imported conversations remain historical source material; current repository documentation and approved specifications are authoritative.

## Result

- `gamified-chore-app-ideas.md`: no user-uploaded image or unpreserved project-art attachment was found. The conversation is text-only.
- `design-pirate-map.md`: the user-uploaded preferred Parrot Island image is already preserved as `design/reference/parrot-island-approved-reference.png` (1536×1024; SHA-256 `42d41ad4a6a77e52f7af5cb8545b20d58eb521e063decd14f91d67970acd3e9d`).
- The earlier generated concept art, previews and prototype cut-outs referenced by the conversation are preserved in the four `Chore_Quests_*.zip` packages audited in `design/asset-audit/`.
- Four additional inline reference thumbnails were recovered from the signed-in conversation's browser cache. They appeared beside the user's question about preparing image assets for upload. They are generic pirate-game visual references, not Chore Quests deliverables and not the approved Parrot Island reference.

## Recovered inline references

The binaries are retained locally under the git-ignored path `design/incoming/chatgpt-recovered/design-pirate-map/`. They are intentionally not committed because their original external source URLs and reuse rights could not be recovered reliably.

| Local file                                   |     Size | SHA-256                                                            | Visual classification                                         |
| -------------------------------------------- | -------: | ------------------------------------------------------------------ | ------------------------------------------------------------- |
| `inline-reference-01-two-pirate-ships.jpg`   | 1400×813 | `bd79852dd04c927043f6e518f1b5879a012011ca67d5193b3f2f2c61ccea1428` | Two detailed pirate ships on a blue presentation background   |
| `inline-reference-02-pirate-asset-sheet.jpg` | 1060×860 | `f1a35c11f00acb5e1a0121f4d420fda11b8176efc95b5e069c522e497e58c056` | Generic pirate props, ships, islands and treasure asset sheet |
| `inline-reference-03-pirate-ui-sheet.jpg`    | 1512×860 | `76f6905cf104a48eec4b3718908cf7fdb7c3ea4f44584c2ec5cd5bed53e38036` | Generic wooden pirate-game menus and HUD components           |
| `inline-reference-04-island-route-map.jpg`   | 2048×709 | `17b29ebc1ccf1ba5c46a0ca5a3bd65149542e4863ddf5619282236a431c15497` | Bright side-view island route with a dotted sailing path      |

## Comparison and audit impact

The four recovered references were compared against 109 image files extracted from the four incoming ZIP packages plus the approved Parrot Island reference:

- no byte-identical SHA-256 match;
- no visual duplicate found during contact-sheet review;
- none contains Chore Quests branding or the approved Parrot Island composition;
- none supplies a clean production asset: each is a flattened presentation image or multi-asset sheet with unknown provenance.

Therefore the recovered material does **not** change any finding, count or classification in `design/asset-audit/`. The asset audit was left unchanged.

## Limitations

Chrome's cache retained image payloads but not a dependable source-URL mapping for these four files. The files are historical evidence only. They must not be copied into `public/`, registered in the asset manifest, used for model training/reference, or shipped unless their original source and licence are independently established.
