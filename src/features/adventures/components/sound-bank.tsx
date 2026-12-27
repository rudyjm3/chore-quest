"use client";

import { useEffect } from "react";

import type { SoundKind } from "@/game/schemas";

import { sceneStore } from "../scene-store";
import { registerSounds } from "../sound";

/**
 * Hands the theme's sound files to the player and reads the saved sound preference, once per page.
 * It renders nothing and never plays anything itself.
 */
export function SoundBank({ sources }: { sources: Partial<Record<SoundKind, string[]>> }) {
  useEffect(() => {
    registerSounds(sources);
    sceneStore.getState().hydrateSound();
  }, [sources]);
  return null;
}
