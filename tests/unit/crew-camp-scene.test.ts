import { describe, expect, it } from "vitest";

import {
  buildSceneSlots,
  pickHighestShip,
  type SceneSlotItem,
} from "@/features/adventures/crew-camp";
import { getAsset, getCrewCampScene, getItemAsset } from "@/game/themes";
import { pirateItems } from "@/game/themes/pirate";

const item = (key: string, equipped: boolean): SceneSlotItem => ({
  key,
  name: key,
  type: "COSMETIC",
  iconKey: null,
  equipped,
});
const anchors = { head: { x: 50, y: 10, label: "Head" }, deck: { x: 50, y: 80, label: "Deck" } };

describe("buildSceneSlots", () => {
  it("shows the equipped item per anchored slot and null for empty spots", () => {
    const slots = buildSceneSlots(anchors, {
      head: [item("hat", false), item("crown", true)],
      deck: [item("cannon", false)],
    });
    expect(slots.map((s) => [s.slot, s.worn?.key ?? null])).toEqual([
      ["head", "crown"],
      ["deck", null],
    ]);
  });
  it("does not draw slots the theme has no anchor for", () => {
    const slots = buildSceneSlots(anchors, { flag: [item("flag", true)] });
    expect(slots.map((s) => s.slot)).toEqual(["head", "deck"]);
    expect(slots.every((s) => s.worn === null)).toBe(true);
  });
});

describe("pirate crew-camp scene data", () => {
  const scene = getCrewCampScene("pirate");
  it("has a ship asset in the manifest", () => {
    expect(scene).not.toBeNull();
    expect(getAsset("pirate", scene?.shipAssetId ?? "")).not.toBeNull();
  });
  it("anchors every slot a wearable item uses and has placeholder art for each item", () => {
    const wearable = pirateItems.filter(
      (i) => i.config && typeof i.config === "object" && "slot" in i.config,
    );
    expect(wearable.length).toBeGreaterThan(0);
    for (const i of wearable) {
      const slot = (i.config as { slot: string }).slot;
      expect(scene?.slots[slot], `anchor for slot ${slot}`).toBeDefined();
      expect(getItemAsset("pirate", i.iconKey), `art for ${i.key}`).not.toBeNull();
    }
  });
  it("keeps every overlay inside the art box and gives every slot one", () => {
    for (const [slot, anchor] of Object.entries(scene?.slots ?? {})) {
      const o = anchor.overlay;
      expect(o, `overlay for ${slot}`).toBeDefined();
      expect(o!.x - o!.width / 2, slot).toBeGreaterThanOrEqual(0);
      expect(o!.x + o!.width / 2, slot).toBeLessThanOrEqual(100);
      expect(o!.y, slot).toBeGreaterThan(0);
    }
  });
  it("returns null for an unknown theme", () => {
    expect(getCrewCampScene("nope")).toBeNull();
  });
});

describe("buildSceneSlots overlays", () => {
  it("passes the theme overlay through so the scene can draw the item on the ship", () => {
    const overlay = { x: 50, y: 8, width: 18 };
    const slots = buildSceneSlots({ head: { x: 50, y: 10, label: "Head", overlay } }, {});
    expect(slots[0].overlay).toEqual(overlay);
  });
});

describe("pickHighestShip", () => {
  const ship = (key: string, tier: number | null) => ({
    key,
    type: "SHIP",
    iconKey: `icon.${key}`,
    config: tier === null ? {} : { tier },
  });
  it("returns null when no ship is owned", () => {
    expect(pickHighestShip([])).toBeNull();
    expect(
      pickHighestShip([{ key: "hat", type: "COSMETIC", iconKey: null, config: {} }]),
    ).toBeNull();
  });
  it("picks the highest tier regardless of order and ignores non-ships", () => {
    const picked = pickHighestShip([
      ship("legendary", 5),
      { key: "hat", type: "COSMETIC", iconKey: null, config: { tier: 9 } },
      ship("starter", 1),
    ]);
    expect(picked).toEqual({ key: "legendary", iconKey: "icon.legendary", tier: 5 });
  });
});
