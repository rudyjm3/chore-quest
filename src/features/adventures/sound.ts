import type { SoundKind } from "@/game/schemas";

/**
 * Feedback sounds, played through one shared Web Audio context. Theme sound files are registered once
 * per page by `SoundBank` (from the theme manifest) and decoded into buffers once sound is on; a kind
 * with no usable file falls back to a tiny synthesised chime (ADR 0016) for `solved` and `oops`, and
 * to silence for the rest. Callers pass whether sound is on; this module never decides that itself.
 *
 * Browsers (Safari especially) only let a context start from a child's own tap, but claim and purchase
 * sounds play after a server round trip. So `prepareSounds` runs inside a tap (the sound toggle, or the
 * first tap on the page) to create and resume the one context; once it is running, later sounds play
 * whenever they are triggered.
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
let context: AudioContext | null = null;
const buffers = new Map<SoundKind, AudioBuffer>();
const loading = new Set<SoundKind>();

/** Replaces the registered sound files (called by `SoundBank` after mount). */
export function registerSounds(next: Partial<Record<SoundKind, string[]>>): void {
  sources = next;
  buffers.clear();
  loading.clear();
}

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext;
  if (!Ctor) return null;
  context ??= new Ctor();
  return context;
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

async function loadBuffer(kind: SoundKind, ctx: AudioContext): Promise<void> {
  if (buffers.has(kind) || loading.has(kind)) return;
  const url = pickSource(kind);
  if (!url) return;
  loading.add(kind);
  try {
    const response = await fetch(url);
    if (!response.ok) return;
    buffers.set(kind, await ctx.decodeAudioData(await response.arrayBuffer()));
  } catch {
    // A file that will not load just means that kind uses its fallback.
  } finally {
    loading.delete(kind);
  }
}

/**
 * Starts (or resumes) the shared audio context and loads the registered sounds. Call it from a tap,
 * and only when the child has sound on. Safe to call repeatedly.
 */
export function prepareSounds(soundOn: boolean): void {
  if (!soundOn) return;
  try {
    const ctx = getContext();
    if (!ctx) return;
    if (ctx.state === "suspended") void ctx.resume();
    for (const kind of Object.keys(sources) as SoundKind[]) void loadBuffer(kind, ctx);
  } catch {
    // Audio is a nicety; never let it break the page.
  }
}

function playBuffer(kind: SoundKind, ctx: AudioContext): boolean {
  const buffer = buffers.get(kind);
  if (!buffer) return false;
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = buffer;
  gain.gain.value = VOLUME;
  source.connect(gain).connect(ctx.destination);
  source.start();
  return true;
}

function playChime(kind: SoundKind, ctx: AudioContext): void {
  const tones = TONES[kind];
  if (!tones) return;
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
    const ctx = getContext();
    if (!ctx) return;
    if (ctx.state === "suspended") void ctx.resume();
    if (!playBuffer(kind, ctx)) {
      void loadBuffer(kind, ctx); // not decoded yet: ready for next time
      playChime(kind, ctx);
    }
  } catch {
    // Audio is a nicety; never let it break the page.
  }
}
