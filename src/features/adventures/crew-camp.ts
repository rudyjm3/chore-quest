import { parseShopConfig } from "@/features/shop/shop-state";

/** Pure crew-camp helpers (no I/O). */

/** The slot an item can be worn in (generic item `config.slot`), or null when it is not wearable. */
export function itemSlot(config: unknown): string | null {
  if (config && typeof config === "object" && "slot" in config) {
    const slot = (config as { slot: unknown }).slot;
    if (typeof slot === "string" && slot.length > 0) return slot;
  }
  return null;
}

export interface OwnedShip {
  key: string;
  iconKey: string | null;
  tier: number;
}

/**
 * The highest-tier ship among owned SHIP items (generic `config.tier`), or null when none is owned.
 * Ties resolve to the first one listed so the result is stable.
 */
export function pickHighestShip(
  items: ReadonlyArray<{ key: string; type: string; iconKey: string | null; config: unknown }>,
): OwnedShip | null {
  let best: OwnedShip | null = null;
  for (const item of items) {
    if (item.type !== "SHIP") continue;
    const tier = parseShopConfig(item.config).tier ?? 0;
    if (!best || tier > best.tier) best = { key: item.key, iconKey: item.iconKey, tier };
  }
  return best;
}

/** Child-friendly label for a slot key: "head" → "Head". */
export function slotLabel(slot: string): string {
  const words = slot.replaceAll("-", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export interface SceneSlotItem {
  key: string;
  name: string;
  type: string;
  iconKey: string | null;
  equipped: boolean;
}

export interface SceneSlotView {
  slot: string;
  label: string;
  x: number;
  y: number;
  /** Where the worn item is drawn on the ship, when the theme defines it (percent of the art box). */
  overlay?: { x: number; y: number; width: number };
  /** What is worn in this slot, or null when it is empty. */
  worn: SceneSlotItem | null;
}

/**
 * Pair the theme's slot anchors with what the child wears (ADR 0018). Slots without an anchor are not
 * drawn (the picker still lists them); anchors without any owned item show as empty spots.
 */
export function buildSceneSlots(
  anchors: Record<
    string,
    { x: number; y: number; label: string; overlay?: { x: number; y: number; width: number } }
  >,
  owned: Record<string, SceneSlotItem[]>,
): SceneSlotView[] {
  return Object.entries(anchors).map(([slot, anchor]) => ({
    slot,
    label: anchor.label,
    x: anchor.x,
    y: anchor.y,
    overlay: anchor.overlay,
    worn: owned[slot]?.find((i) => i.equipped) ?? null,
  }));
}
