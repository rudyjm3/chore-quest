import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  advanceObjective,
  chapterComplete,
  chapterUnlocked,
  completionMatchesObjective,
  levelForXp,
  missingRequirements,
  parseObjectiveConfig,
} from "@/game/engine";
import { getPuzzleVerifier } from "@/game/puzzles";
import { adventureDefinitionSchema, assetManifestSchema, SOUND_KINDS } from "@/game/schemas";
import { CHILD_LINKS } from "@/components/layout/child-links";
import { getSoundSources, getThemeBranding } from "@/game/themes";
import {
  pirateAchievements,
  pirateAdventure,
  pirateAssetManifest,
  pirateItems,
} from "@/game/themes/pirate";

describe("chapter unlock conditions", () => {
  const parrotIsland = pirateAdventure.chapters.find((c) => c.key === "parrot-island")!;
  const requires = parrotIsland.config.unlock.requires;

  it("stays locked until Home Port is complete AND three crates are held", () => {
    const base = {
      chapterStatusByKey: {},
      inventoryByItemKey: {},
      completedQuestKeys: new Set<string>(),
    };
    expect(chapterUnlocked(requires, base)).toBe(false);
    expect(
      chapterUnlocked(requires, { ...base, chapterStatusByKey: { "home-port": "COMPLETED" } }),
    ).toBe(false);
    expect(chapterUnlocked(requires, { ...base, inventoryByItemKey: { "supply-crate": 3 } })).toBe(
      false,
    );
    expect(
      chapterUnlocked(requires, {
        ...base,
        chapterStatusByKey: { "home-port": "COMPLETED" },
        inventoryByItemKey: { "supply-crate": 3 },
      }),
    ).toBe(true);
  });

  it("reports what is missing", () => {
    const missing = missingRequirements(requires, {
      chapterStatusByKey: { "home-port": "COMPLETED" },
      inventoryByItemKey: { "supply-crate": 1 },
      completedQuestKeys: new Set(),
    });
    expect(missing).toEqual([{ type: "ITEM", itemKey: "supply-crate", quantity: 3 }]);
  });

  it("a chapter completes when all required quests are done", () => {
    expect(chapterComplete(["a", "b"], new Set(["a"]))).toBe(false);
    expect(chapterComplete(["a", "b"], new Set(["a", "b"]))).toBe(true);
    expect(chapterComplete([], new Set())).toBe(true);
  });

  it("derives player level from thresholds", () => {
    expect(levelForXp(0, [100, 250])).toBe(1);
    expect(levelForXp(100, [100, 250])).toBe(2);
    expect(levelForXp(999, [100, 250])).toBe(3);
  });
});

describe("objectives", () => {
  it("clamps progress to the target", () => {
    expect(advanceObjective({ currentCount: 2, targetCount: 3 })).toEqual({ next: 3, applied: 1 });
    expect(advanceObjective({ currentCount: 3, targetCount: 3 })).toEqual({ next: 3, applied: 0 });
  });

  it("matches completions by source and category", () => {
    const anyChore = parseObjectiveConfig({ eligibility: {} });
    expect(
      completionMatchesObjective("APPROVED_ACTIVITIES", anyChore, {
        sourceType: "TASK_OCCURRENCE",
        taskCategory: "CHORE",
      }),
    ).toBe(true);
    const hygieneOnly = parseObjectiveConfig({ eligibility: { categories: ["HYGIENE"] } });
    expect(
      completionMatchesObjective("APPROVED_ACTIVITIES", hygieneOnly, {
        sourceType: "TASK_OCCURRENCE",
        taskCategory: "CHORE",
      }),
    ).toBe(false);
    expect(
      completionMatchesObjective("COMPLETE_ROUTINES", anyChore, {
        sourceType: "ROUTINE_RUN",
        taskCategory: null,
      }),
    ).toBe(true);
    expect(
      completionMatchesObjective("COMPLETE_PUZZLE", anyChore, {
        sourceType: "TASK_OCCURRENCE",
        taskCategory: "CHORE",
      }),
    ).toBe(false);
  });
});

describe("pirate theme data", () => {
  it("validates against the adventure definition schema", () => {
    expect(() => adventureDefinitionSchema.parse(pirateAdventure)).not.toThrow();
    expect(pirateAdventure.chapters.map((c) => c.key)).toEqual([
      "home-port",
      "parrot-island",
      "shipwreck-cove",
      "skull-reef",
      "whispering-jungle",
      "treasure-island",
    ]);
  });

  it("every item/puzzle referenced by chapters exists", () => {
    const itemKeys = new Set(pirateAdventure.items.map((i) => i.key));
    for (const chapter of pirateAdventure.chapters) {
      for (const reward of chapter.config.rewards.items)
        expect(itemKeys.has(reward.itemKey)).toBe(true);
      for (const req of chapter.config.unlock.requires) {
        if (req.type === "ITEM") expect(itemKeys.has(req.itemKey)).toBe(true);
      }
      const puzzleKeys = new Set(chapter.puzzles.map((p) => p.key));
      for (const quest of chapter.quests) {
        for (const objective of quest.objectives) {
          if (objective.config.grantItemKey)
            expect(itemKeys.has(objective.config.grantItemKey)).toBe(true);
          if (objective.config.puzzleKey)
            expect(puzzleKeys.has(objective.config.puzzleKey)).toBe(true);
        }
      }
    }
  });

  const LOCATION_KEYS = [
    "crew-camp",
    "dock",
    "hidden-cove",
    "lighthouse",
    "quest-board",
    "supply-shop",
  ] as const;
  const EXPRESSIONS = ["joyful", "thinking", "surprised"] as const;

  const CHAPTER_SCENE_KEYS = [
    "parrot-island",
    "shipwreck-cove",
    "skull-reef",
    "whispering-jungle",
    "treasure-island",
  ] as const;
  /** Logo sign, one menu icon per child-area link, state badges and stars (the map HUD). */
  const HUD_ART_IDS: string[] = [
    "ui.logo",
    ...CHILD_LINKS.map((l) => `ui.menu.${l.key}`),
    ...["completed", "current", "locked", "side-mission"].map((s) => `ui.status.${s}`),
    "ui.star.full",
    "ui.star.empty",
  ];

  const PUZZLE_ART_IDS: string[] = (() => {
    const ids: string[] = [];
    for (const chapter of pirateAdventure.chapters) {
      for (const puzzle of chapter.puzzles) {
        const data = puzzle.config.data as Record<string, unknown>;
        const keys: string[] =
          puzzle.type === "sequence-match"
            ? (data.symbols as string[])
            : puzzle.type === "pair-match"
              ? [...(data.parts as { key: string }[]), ...(data.tools as { key: string }[])].map(
                  (i) => i.key,
                )
              : puzzle.type === "clue-order"
                ? (data.items as { key: string }[]).map((i) => i.key)
                : [];
        // Glyph meanings (day, night, danger...) are ideas, not pictures: they stay text.
        const textOnly =
          puzzle.key === "temple-glyphs" ? ["day", "night", "danger", "water", "warmth"] : [];
        for (const key of keys) {
          if (!textOnly.includes(key)) ids.push(`puzzle.${puzzle.key}.${key.toLowerCase()}`);
        }
      }
    }
    ids.push(...["water", "trail", "rocks", "start", "goal", "ship"].map((n) => `route.${n}`));
    return ids;
  })();

  const ITEM_ICON_IDS = [
    "item.supply-crate",
    "item.compass-feather",
    "item.salvage-plank",
    "item.rope-coil",
    "item.chart-piece",
    "item.kraken-tooth",
    "item.jade-idol",
    "item.stone-mask",
    "item.sun-key",
    "item.blackbeards-treasure",
    "item.map-fragment",
    "item.cove-pearl",
    "item.gold-doubloon",
    "cosmetic.blackbeards-flag",
    "upgrade.patched-sail",
    "upgrade.parrot-perch",
    "upgrade.brass-cannon",
    "cosmetic.captain-hat",
    "item.magic-compass",
  ] as const;
  const SHIP_TIERS = ["starter", "explorer", "voyager", "captain", "legendary"] as const;

  it("asset manifest validates and flags placeholders", () => {
    expect(() => assetManifestSchema.parse(pirateAssetManifest)).not.toThrow();
    const productionIds = new Set([
      "map.world",
      "character.captain",
      "character.pip",
      "character.child-avatar-base",
      "scene.home-port",
      ...ITEM_ICON_IDS,
      "ui.reward-chest-closed",
      "character.child-avatar-side",
      "character.child-avatar-back",
      "character.pip.flying",
      "ui.nameplate",
      "ui.fog",
      ...SHIP_TIERS.map((t) => `ship.${t}.sailing`),
      "worn.cosmetic.blackbeards-flag",
      "ui.reward-chest-open",
      ...pirateAchievements.map((a) => a.iconKey ?? ""),
      ...CHAPTER_SCENE_KEYS.map((k) => `scene.${k}`),
      ...LOCATION_KEYS.map((k) => `location.${k}`),
      ...EXPRESSIONS.flatMap((e) => [`character.captain.${e}`, `character.pip.${e}`]),
      ...SHIP_TIERS.map((t) => `ship.${t}`),
      ...pirateAdventure.chapters.map((c) => `island.${c.key}`),
      ...PUZZLE_ART_IDS,
      "ui.marker",
      ...HUD_ART_IDS,
    ]);
    for (const asset of pirateAssetManifest.assets) {
      expect(asset.placeholder, asset.id).toBe(!productionIds.has(asset.id));
    }
    expect(productionIds.size).toBe(130 + HUD_ART_IDS.length);
  });

  describe("production art", () => {
    const PNG_SIGNATURE = "89504e470d0a1a0a";
    const COLOR_TYPE_RGBA = 6;

    function readPngHeader(publicPath: string) {
      const file = readFileSync(path.join(process.cwd(), "public", publicPath));
      expect(file.subarray(0, 8).toString("hex"), publicPath).toBe(PNG_SIGNATURE);
      expect(file.subarray(12, 16).toString("ascii"), publicPath).toBe("IHDR");
      return {
        width: file.readUInt32BE(16),
        height: file.readUInt32BE(20),
        colorType: file.readUInt8(25),
      };
    }

    /** Pixel size from a WebP header (VP8, VP8L or VP8X); node:fs only. */
    function readWebpSize(publicPath: string) {
      const file = readFileSync(path.join(process.cwd(), "public", publicPath));
      expect(file.subarray(0, 4).toString("ascii"), publicPath).toBe("RIFF");
      expect(file.subarray(8, 12).toString("ascii"), publicPath).toBe("WEBP");
      const chunk = file.subarray(12, 16).toString("ascii");
      if (chunk === "VP8X") {
        return { width: file.readUIntLE(24, 3) + 1, height: file.readUIntLE(27, 3) + 1 };
      }
      if (chunk === "VP8L") {
        expect(file.readUInt8(20), publicPath).toBe(0x2f);
        const bits = file.readUInt32LE(21);
        return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
      }
      expect(chunk, publicPath).toBe("VP8 ");
      expect(file.subarray(23, 26).toString("hex"), publicPath).toBe("9d012a");
      return { width: file.readUInt16LE(26) & 0x3fff, height: file.readUInt16LE(28) & 0x3fff };
    }

    it("has a transparent 192x192 PNG for each of the 19 item and cosmetic icons", () => {
      for (const id of ITEM_ICON_IDS) {
        const asset = pirateAssetManifest.assets.find((a) => a.id === id);
        expect(asset, id).toBeDefined();
        expect(asset?.path, id).toMatch(
          /^\/assets\/adventures\/pirate\/(collectibles|cosmetics)\/[a-z-]+\.png$/,
        );
        expect([asset?.width, asset?.height], id).toEqual([96, 96]);
        expect(readPngHeader(asset?.path ?? ""), id).toEqual({
          width: 192,
          height: 192,
          colorType: COLOR_TYPE_RGBA,
        });
      }
    });

    it("has a production icon for every item the pirate theme defines", () => {
      for (const item of pirateItems) {
        const asset = pirateAssetManifest.assets.find((a) => a.id === item.iconKey);
        expect(asset, item.key).toBeDefined();
        if (item.type !== "SHIP") continue;
        expect(asset?.placeholder, item.key).toBe(false);
      }
    });

    it("has a transparent 192x192 badge for every achievement", () => {
      expect(pirateAchievements).toHaveLength(11);
      for (const achievement of pirateAchievements) {
        const asset = pirateAssetManifest.assets.find((a) => a.id === achievement.iconKey);
        expect(asset, achievement.key).toBeDefined();
        expect(asset?.placeholder, achievement.key).toBe(false);
        expect(asset?.path, achievement.key).toMatch(
          /^\/assets\/adventures\/pirate\/achievements\/[a-z-]+\.png$/,
        );
        expect(readPngHeader(asset?.path ?? ""), achievement.key).toEqual({
          width: 192,
          height: 192,
          colorType: COLOR_TYPE_RGBA,
        });
      }
    });

    it("has transparent 512x512 closed and open reward chests that share a baseline", () => {
      for (const id of ["ui.reward-chest-closed", "ui.reward-chest-open"]) {
        const asset = pirateAssetManifest.assets.find((a) => a.id === id);
        expect(asset?.placeholder, id).toBe(false);
        expect([asset?.width, asset?.height], id).toEqual([256, 256]);
        expect(readPngHeader(asset?.path ?? ""), id).toEqual({
          width: 512,
          height: 512,
          colorType: COLOR_TYPE_RGBA,
        });
      }
    });

    it("has a 12-frame sailing strip per ship tier, one frame size and a clean loop length", () => {
      for (const tier of SHIP_TIERS) {
        const asset = pirateAssetManifest.assets.find((a) => a.id === `ship.${tier}.sailing`);
        expect(asset, tier).toBeDefined();
        expect(asset?.placeholder, tier).toBe(false);
        expect(asset?.animation, tier).toMatchObject({ kind: "sprite", frames: 12 });
        // 12 frames of 480x360 at 1.5x the 320x240 display size.
        expect(readWebpSize(asset?.path ?? ""), tier).toEqual({ width: 5760, height: 360 });
        expect([asset?.width, asset?.height], tier).toEqual([3840, 240]);
      }
    });

    it("has a transparent worn-flag overlay 4x its 150x100 display size", () => {
      const asset = pirateAssetManifest.assets.find(
        (a) => a.id === "worn.cosmetic.blackbeards-flag",
      );
      expect([asset?.width, asset?.height]).toEqual([150, 100]);
      expect(readPngHeader(asset?.path ?? "")).toEqual({
        width: 600,
        height: 400,
        colorType: COLOR_TYPE_RGBA,
      });
    });

    it("has a transparent nameplate with a blank panel and a soft-edged fog overlay", () => {
      const plate = pirateAssetManifest.assets.find((a) => a.id === "ui.nameplate");
      expect(plate?.placeholder).toBe(false);
      expect(readPngHeader(plate?.path ?? "")).toEqual({
        width: 998,
        height: 300,
        colorType: COLOR_TYPE_RGBA,
      });
      const fog = pirateAssetManifest.assets.find((a) => a.id === "ui.fog");
      expect(fog?.placeholder).toBe(false);
      expect(readWebpSize(fog?.path ?? "")).toEqual({ width: 1200, height: 800 });
    });

    it("has transparent child side/back views on the base's canvas and a flying Pip", () => {
      for (const [id, size] of [
        ["character.child-avatar-side", { width: 512, height: 768 }],
        ["character.child-avatar-back", { width: 512, height: 768 }],
        ["character.pip.flying", { width: 512, height: 512 }],
      ] as const) {
        const asset = pirateAssetManifest.assets.find((a) => a.id === id);
        expect(asset?.placeholder, id).toBe(false);
        expect(readPngHeader(asset?.path ?? ""), id).toEqual({
          ...size,
          colorType: COLOR_TYPE_RGBA,
        });
      }
    });

    it("has 192x192 RGBA art for every puzzle choice and the six route tiles", () => {
      const ids = PUZZLE_ART_IDS;
      expect(ids).toHaveLength(53);
      for (const id of ids) {
        const asset = pirateAssetManifest.assets.find((a) => a.id === id);
        expect(asset, id).toBeDefined();
        expect(asset?.placeholder, id).toBe(false);
        expect(readPngHeader(asset?.path ?? ""), id).toEqual({
          width: 192,
          height: 192,
          colorType: COLOR_TYPE_RGBA,
        });
      }
    });

    it("has 128x128 RGBA art for every menu link, status badge and star, and the logo sign", () => {
      for (const id of HUD_ART_IDS.filter((i) => i !== "ui.logo")) {
        const asset = pirateAssetManifest.assets.find((a) => a.id === id);
        expect(asset, id).toBeDefined();
        expect(readPngHeader(asset?.path ?? ""), id).toEqual({
          width: 128,
          height: 128,
          colorType: COLOR_TYPE_RGBA,
        });
      }
      const logo = pirateAssetManifest.assets.find((a) => a.id === "ui.logo");
      expect(readPngHeader(logo?.path ?? "")).toEqual({
        width: 880,
        height: 750,
        colorType: COLOR_TYPE_RGBA,
      });
    });

    it("names the quest pack under the logo and finds its logo art", () => {
      const branding = getThemeBranding("pirate");
      expect(branding?.packName).toBe("Pirate Crew");
      expect(branding?.logo?.id).toBe("ui.logo");
      expect(getThemeBranding("no-such-theme")).toBeNull();
    });

    it("has a transparent map marker medallion and no placeholder art left", () => {
      const marker = pirateAssetManifest.assets.find((a) => a.id === "ui.marker");
      expect(marker?.placeholder).toBe(false);
      expect(readPngHeader(marker?.path ?? "")).toEqual({
        width: 192,
        height: 192,
        colorType: COLOR_TYPE_RGBA,
      });
      expect(pirateAssetManifest.assets.filter((a) => a.placeholder)).toEqual([]);
    });

    it("ships every sound effect in both formats, with real audio files", () => {
      expect(pirateAssetManifest.sounds.map((s) => s.id)).toEqual(
        SOUND_KINDS.map((k) => `sound.${k}`),
      );
      for (const sound of pirateAssetManifest.sounds) {
        expect(sound.placeholder, sound.id).toBe(false);
        expect(
          sound.sources.map((s) => s.mime),
          sound.id,
        ).toEqual(["audio/ogg", "audio/mpeg"]);
        for (const source of sound.sources) {
          const file = readFileSync(path.join(process.cwd(), "public", source.path));
          // A short effect: not empty, and well under 100 KB so it never slows a page.
          expect(file.length, source.path).toBeGreaterThan(1000);
          expect(file.length, source.path).toBeLessThan(100_000);
          const magic = file.subarray(0, 4).toString("latin1");
          expect(
            source.mime === "audio/ogg"
              ? magic === "OggS"
              : magic.startsWith("ID3") || file[0] === 0xff,
            source.path,
          ).toBe(true);
        }
      }
    });

    it("lists sound sources per kind, best format first", () => {
      const sources = getSoundSources("pirate");
      expect(Object.keys(sources).sort()).toEqual([...SOUND_KINDS].sort());
      expect(sources.claim?.[0]).toMatch(/\.ogg$/);
      expect(getSoundSources("no-such-theme")).toEqual({});
    });

    it("has a 3200x1800 WebP scene for each of the five other chapters", () => {
      for (const key of CHAPTER_SCENE_KEYS) {
        const asset = pirateAssetManifest.assets.find((a) => a.id === `scene.${key}`);
        expect(asset?.type, key).toBe("scene");
        expect(asset?.chapterKey, key).toBe(key);
        expect(asset?.path, key).toBe(`/assets/adventures/pirate/scenes/${key}.webp`);
        expect([asset?.width, asset?.height], key).toEqual([1600, 900]);
        expect(readWebpSize(asset?.path ?? ""), key).toEqual({ width: 3200, height: 1800 });
      }
    });

    it("has a 3200x1800 WebP Home Port scene displayed at 1600x900", () => {
      const asset = pirateAssetManifest.assets.find((a) => a.id === "scene.home-port");
      expect(asset?.type).toBe("scene");
      expect(asset?.path).toBe("/assets/adventures/pirate/scenes/home-port.webp");
      expect([asset?.width, asset?.height]).toEqual([1600, 900]);
      expect(readWebpSize(asset?.path ?? "")).toEqual({ width: 3200, height: 1800 });
    });

    it("has a 1760x1176 WebP illustration for each of the six locations", () => {
      for (const key of LOCATION_KEYS) {
        const asset = pirateAssetManifest.assets.find((a) => a.id === `location.${key}`);
        expect(asset, key).toBeDefined();
        expect(asset?.type, key).toBe("scene");
        expect(asset?.path, key).toBe(`/assets/adventures/pirate/locations/${key}.webp`);
        expect([asset?.width, asset?.height], key).toEqual([880, 588]);
        expect(readWebpSize(asset?.path ?? ""), key).toEqual({ width: 1760, height: 1176 });
      }
    });

    it("has transparent 2x PNG expressions for the captain and Pip", () => {
      const sizes = { captain: [512, 768], pip: [512, 512] } as const;
      for (const who of ["captain", "pip"] as const) {
        for (const expression of EXPRESSIONS) {
          const id = `character.${who}.${expression}`;
          const asset = pirateAssetManifest.assets.find((a) => a.id === id);
          expect(asset?.type, id).toBe("character");
          expect(asset?.path, id).toBe(
            `/assets/adventures/pirate/characters/${who}-${expression}.png`,
          );
          expect([asset?.width, asset?.height], id).toEqual([sizes[who][0] / 2, sizes[who][1] / 2]);
          expect(readPngHeader(asset?.path ?? ""), id).toEqual({
            width: sizes[who][0],
            height: sizes[who][1],
            colorType: COLOR_TYPE_RGBA,
          });
        }
      }
    });

    it("has a transparent 1024x1024 island for every chapter", () => {
      for (const chapter of pirateAdventure.chapters) {
        const asset = pirateAssetManifest.assets.find((a) => a.id === `island.${chapter.key}`);
        expect(asset, chapter.key).toBeDefined();
        expect(asset?.type).toBe("marker");
        expect(asset?.chapterKey).toBe(chapter.key);
        const header = readPngHeader(asset?.path ?? "");
        expect(header, chapter.key).toEqual({
          width: 1024,
          height: 1024,
          colorType: COLOR_TYPE_RGBA,
        });
        expect([asset?.width, asset?.height]).toEqual([1024, 1024]);
      }
    });

    it("has transparent 2x PNGs for the captain, Pip and the child avatar base", () => {
      const expected = {
        "character.captain": { file: "captain", size: [512, 768], display: [256, 384] },
        "character.pip": { file: "pip", size: [512, 512], display: [256, 256] },
        "character.child-avatar-base": {
          file: "child-avatar-base",
          size: [512, 768],
          display: [256, 384],
        },
      } as const;
      for (const [id, want] of Object.entries(expected)) {
        const asset = pirateAssetManifest.assets.find((a) => a.id === id);
        expect(asset?.type, id).toBe("character");
        expect(asset?.path, id).toBe(`/assets/adventures/pirate/characters/${want.file}.png`);
        expect([asset?.width, asset?.height], id).toEqual(want.display);
        expect(readPngHeader(asset?.path ?? ""), id).toEqual({
          width: want.size[0],
          height: want.size[1],
          colorType: COLOR_TYPE_RGBA,
        });
      }
    });

    it("has a transparent 640x480 PNG for each of the five ship tiers", () => {
      for (const tier of SHIP_TIERS) {
        const asset = pirateAssetManifest.assets.find((a) => a.id === `ship.${tier}`);
        expect(asset, tier).toBeDefined();
        expect(asset?.type).toBe("ship");
        expect(asset?.path).toBe(`/assets/adventures/pirate/ships/ship-${tier}.png`);
        expect(asset?.animation?.kind).toBe("sway");
        expect([asset?.width, asset?.height]).toEqual([320, 240]);
        expect(readPngHeader(asset?.path ?? ""), tier).toEqual({
          width: 640,
          height: 480,
          colorType: COLOR_TYPE_RGBA,
        });
      }
    });

    it("resolves the icon of every ship item to a production manifest asset", () => {
      const ships = pirateItems.filter((i) => i.type === "SHIP");
      expect(ships.map((i) => i.iconKey)).toEqual(SHIP_TIERS.map((t) => `ship.${t}`));
      for (const ship of ships) {
        const asset = pirateAssetManifest.assets.find((a) => a.id === ship.iconKey);
        expect(asset, ship.key).toBeDefined();
        expect(asset?.placeholder, ship.key).toBe(false);
      }
    });

    it("has a 3200x1800 world map matching the manifest", () => {
      const asset = pirateAssetManifest.assets.find((a) => a.id === "map.world");
      const header = readPngHeader(asset?.path ?? "");
      expect([header.width, header.height]).toEqual([3200, 1800]);
      expect([asset?.width, asset?.height]).toEqual([3200, 1800]);
    });

    it("keeps every island fully inside the map frame with a 3% margin (opaque pixels)", () => {
      const islandWidth = 15; // percent of map width (see adventure-map.tsx)
      const heightPercent = (islandWidth * 16) / 9; // art is square on a 16:9 map
      const baseline = 950 / 1024;
      const tallestContentTop = 143 / 1024; // treasure-island: highest opaque row in the 1024px art
      for (const chapter of pirateAdventure.chapters) {
        const { x, y } = chapter.config.mapMarker;
        expect(x - islandWidth / 2, chapter.key).toBeGreaterThanOrEqual(3);
        expect(x + islandWidth / 2, chapter.key).toBeLessThanOrEqual(97);
        expect(
          y - heightPercent * (baseline - tallestContentTop),
          chapter.key,
        ).toBeGreaterThanOrEqual(3);
        expect(y + heightPercent * (1 - baseline), chapter.key).toBeLessThanOrEqual(97);
      }
    });
  });
});

describe("puzzles", () => {
  it("verifies the compass sequence server-side", () => {
    const verifier = getPuzzleVerifier("sequence-match");
    const config = verifier.parseConfig({
      symbols: ["N", "E", "S", "W"],
      sequence: ["N", "E", "S", "W"],
    });
    expect(verifier.verify(config, { sequence: ["N", "E", "S", "W"] }).correct).toBe(true);
    expect(verifier.verify(config, { sequence: ["N", "E"] }).correct).toBe(false);
    expect(verifier.verify(config, "garbage").correct).toBe(false);
  });

  it("never sends the answer to the client and keeps feedback vague and theme-neutral", () => {
    const verifier = getPuzzleVerifier("sequence-match");
    const config = verifier.parseConfig({
      symbols: ["N", "E", "S", "W"],
      sequence: ["W", "S", "E", "N"],
      hint: "follow the sun",
    });
    const view = verifier.toClientView(config);
    expect(view).toEqual({ symbols: ["N", "E", "S", "W"], hint: "follow the sun" });
    expect(JSON.stringify(view)).not.toContain("sequence");
    // A near miss and a total miss get the same words: no per-position or per-symbol hints.
    const near = verifier.verify(config, { sequence: ["W", "S", "E", "E"] });
    const far = verifier.verify(config, { sequence: ["N", "N", "N", "N"] });
    expect(near).toEqual(far);
    expect(near.feedback).not.toMatch(/\d|compass|needle|pirate/i);
    expect(verifier.verify(config, { sequence: ["W", "S", "E", "N"] }).feedback).not.toMatch(
      /compass|needle|pirate/i,
    );
  });

  it("rejects unknown puzzle types", () => {
    expect(() => getPuzzleVerifier("nope")).toThrow();
  });
});
