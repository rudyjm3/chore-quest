import { SOUND_KINDS } from "@/game/schemas";
import type {
  AdventureDefinition,
  AssetEntry,
  AssetManifest,
  CrewCampScene,
  DialogueSituation,
  NpcDialogue,
  SoundKind,
} from "@/game/schemas";

import {
  pirateAdventure,
  pirateAssetManifest,
  pirateBranding,
  pirateCrewCampScene,
  pipDialogue,
  pipExpressionAssetId,
} from "./pirate";

/** Registry of authored adventure themes. The seed writes these to the database. */
export const adventureThemes: Record<
  string,
  { definition: AdventureDefinition; manifest: AssetManifest }
> = {
  pirate: { definition: pirateAdventure, manifest: pirateAssetManifest },
};

export function getAssetManifest(themeKey: string): AssetManifest | undefined {
  return adventureThemes[themeKey]?.manifest;
}

/**
 * Artwork for an item, looked up by its `iconKey` in the theme's manifest. Returns null when the
 * theme has no art for it yet: callers show a neutral placeholder, they never build `/assets/...`
 * paths themselves.
 */
export function getItemAsset(
  themeKey: string | null | undefined,
  iconKey: string | null | undefined,
): AssetEntry | null {
  if (!themeKey || !iconKey) return null;
  return getAssetManifest(themeKey)?.assets.find((a) => a.id === iconKey) ?? null;
}

/** Pack name (the logo subtitle) and logo art per theme; null when the theme has neither. */
const branding: Record<string, { packName: string; logoAssetId: string }> = {
  pirate: pirateBranding,
};

export function getThemeBranding(
  themeKey: string,
): { packName: string; logo: AssetEntry | null } | null {
  const entry = branding[themeKey];
  if (!entry) return null;
  return { packName: entry.packName, logo: getAsset(themeKey, entry.logoAssetId) };
}

/** Authored NPC dialogue per theme, keyed by `npcKey`. */
const dialogues: Record<string, Record<string, NpcDialogue>> = {
  pirate: { pip: pipDialogue },
};

export function getNpcDialogue(themeKey: string, npcKey: string): NpcDialogue | null {
  return dialogues[themeKey]?.[npcKey] ?? null;
}

/** Crew-camp ship scene layout per theme (ADR 0018). */
const crewCampScenes: Record<string, CrewCampScene> = { pirate: pirateCrewCampScene };

export function getCrewCampScene(themeKey: string): CrewCampScene | null {
  return crewCampScenes[themeKey] ?? null;
}

/** A manifest asset by id, or null when the theme has none. */
export function getAsset(themeKey: string, assetId: string): AssetEntry | null {
  return getAssetManifest(themeKey)?.assets.find((a) => a.id === assetId) ?? null;
}

/** Portrait asset id for an NPC in a dialogue situation, or null when the NPC has no expressions. */
export function getNpcPortraitId(
  themeKey: string,
  npcKey: string,
  situation: DialogueSituation,
): string | null {
  return themeKey === "pirate" && npcKey === "pip" ? pipExpressionAssetId(situation) : null;
}

/**
 * Sound effect sources for a theme, best format first, keyed by kind. Kinds the theme has no sound
 * for are simply absent: the player then stays silent (or uses its built-in chime).
 */
export function getSoundSources(themeKey: string): Partial<Record<SoundKind, string[]>> {
  const sources: Partial<Record<SoundKind, string[]>> = {};
  for (const kind of SOUND_KINDS) {
    const entry = getAssetManifest(themeKey)?.sounds.find((s) => s.id === `sound.${kind}`);
    if (entry) sources[kind] = entry.sources.map((s) => s.path);
  }
  return sources;
}
