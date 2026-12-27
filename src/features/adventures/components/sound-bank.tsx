"use client";

import { useEffect } from "react";

import type { SoundKind } from "@/game/schemas";

import { sceneStore } from "../scene-store";
import { prepareSounds, registerSounds } from "../sound";

/**
 * Hands the theme's sound files to the player and reads the saved sound preference, once per page.
 * It also starts the audio context from a child's own tap (the first tap on the page, or the sound
 * toggle turning sound on), because browsers will not start audio from a server response. It renders
 * nothing and never plays anything itself.
 */
export function SoundBank({ sources }: { sources: Partial<Record<SoundKind, string[]>> }) {
  useEffect(() => {
    registerSounds(sources);
    const store = sceneStore.getState();
    store.hydrateSound();

    const onGesture = () => prepareSounds(sceneStore.getState().soundOn);
    document.addEventListener("pointerdown", onGesture, { capture: true });
    document.addEventListener("keydown", onGesture, { capture: true });
    // Turning sound on is itself a tap: prepare in the same call stack so the browser allows it.
    const unsubscribe = sceneStore.subscribe((state, previous) => {
      if (state.soundOn && !previous.soundOn) prepareSounds(true);
    });
    return () => {
      document.removeEventListener("pointerdown", onGesture, { capture: true });
      document.removeEventListener("keydown", onGesture, { capture: true });
      unsubscribe();
    };
  }, [sources]);
  return null;
}
