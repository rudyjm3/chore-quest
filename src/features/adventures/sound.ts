import type { SoundKind } from "@/game/schemas";

/**
 * Feedback sounds. Theme sound files are registered once per page by `SoundBank` (from the theme
 * manifest); a kind with no registered file falls back to a tiny synthesised chime (ADR 0016) for
 * `solved` and `oops`, and to silence for the rest. Callers pass whether sound is on; this module
 * never decides that itself, and it only ever runs in response to a child's own action (browsers
 * require that to start audio anyway).
 */
type Tone = { freq: number; at: number; length: number };

const TONES: Partial<Record<SoundKind, Tone[]>> = {
  solved: [
    { freq: 523.25, at: 0, length: 0.14 },
    { freq: 659.25, at: 0.14, length: 0.14 },
    { freq: 783.99, at: 0.28, length: 0.28 },
  ],
  oops: [{ freq: 261.63, at: 0, length: 0.22 }],
};

const VOLUME = 0.7; // files are already mastered quietly; this is a second safety margin

let sources: Partial<Record<SoundKind, string[]>> = {};
const players = new Map<string, HTMLAudioElement>();
let context: AudioContext | null = null;

/** Replaces the registered sound files (called by `SoundBank` after mount). */
export function registerSounds(next: Partial<Record<SoundKind, string[]>>): void {
  sources = next;
  players.clear();
}

function mimeOf(url: string): string {
  return url.endsWith(".ogg") ? "audio/ogg" : "audio/mpeg";
}

/** The first registered format this browser can decode, or null. */
function pickSource(kind: SoundKind): string | null {
  const urls = sources[kind];
  if (!urls?.length) return null;
  const probe = new Audio();
  return urls.find((url) => probe.canPlayType(mimeOf(url)) !== "") ?? null;
}

function playFile(kind: SoundKind): boolean {
  const url = pickSource(kind);
  if (!url) return false;
  let audio = players.get(kind);
  if (!audio) {
    audio = new Audio(url);
    audio.preload = "auto";
    audio.volume = VOLUME;
    players.set(kind, audio);
  }
  audio.currentTime = 0;
  void audio.play().catch(() => {
    // Blocked or interrupted playback is not an error worth surfacing.
  });
  return true;
}

function playChime(kind: SoundKind): void {
  const tones = TONES[kind];
  const Ctor = window.AudioContext;
  if (!tones || !Ctor) return;
  context ??= new Ctor();
  const ctx = context;
  if (ctx.state === "suspended") void ctx.resume();
  for (const tone of tones) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + tone.at;
    osc.type = "sine";
    osc.frequency.value = tone.freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02); // quiet on purpose
    gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + tone.length + 0.05);
  }
}

export function playFeedbackSound(kind: SoundKind, soundOn: boolean): void {
  if (!soundOn || typeof window === "undefined") return;
  try {
    if (!playFile(kind)) playChime(kind);
  } catch {
    // Audio is a nicety; never let it break the page.
  }
}
