# ChatGPT inline-image recovery

Recovery date: 2026-12-01

This record supplements the two text imports in this directory. The imported conversations remain historical source material; current repository documentation and approved specifications are authoritative.

## Result

- `gamified-chore-app-ideas.md`: no user-uploaded image or unpreserved project-art attachment was found. The conversation is text-only.
- `design-pirate-map.md`: the user-uploaded preferred Parrot Island image is already preserved as `design/reference/parrot-island-approved-reference.png` (1536×1024; SHA-256 `42d41ad4a6a77e52f7af5cb8545b20d58eb521e063decd14f91d67970acd3e9d`).
- The ChatGPT-created concept art, previews and prototype cut-outs are preserved in the four `Chore_Quests_*.zip` packages audited in `design/asset-audit/`. Near the end of `design-pirate-map.md`, the conversation offers the same four package titles and versions as individual downloads: **Pirate Ship Assets V2**, **Pirate Island Assets V3**, **Home Port Chapter 1 V4** and **Parrot Island Chapter 2 V5**.
- Four additional inline reference thumbnails were recovered from the signed-in conversation's browser cache. They appeared beside the user's question about preparing image assets for upload. On 2026-12-01 the owner confirmed that these were images used for inspiration, **not designs created by ChatGPT for Chore Quests**. They are not project deliverables and are not the approved Parrot Island reference.

## Recovered inline references

The binaries are retained locally under the git-ignored path `design/incoming/chatgpt-inspiration-references/design-pirate-map/`. They are intentionally not committed because their original external source URLs and reuse rights could not be recovered reliably.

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

The four ZIP files attached by the owner on 2026-12-01 are byte-identical to the four packages already audited: all four SHA-256 hashes match the values in `design/asset-audit/PROVENANCE.md`. Their filenames correspond to the four versioned download titles at the end of the imported conversation. These packages—not the recovered inspiration thumbnails—are the preserved ChatGPT-created Chore Quests designs.

The inspiration thumbnails do **not** change an asset count, duplicate relationship, readiness classification or production gap. The audit's provenance record was updated only to preserve the owner's classification; the package inventory and findings remain unchanged.

## Limitations

Chrome's cache retained image payloads but not a dependable source-URL mapping for these four files. The files are historical evidence only. They must not be copied into `public/`, registered in the asset manifest, used for model training/reference, or shipped unless their original source and licence are independently established.
