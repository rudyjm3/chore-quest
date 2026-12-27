import Image from "next/image";
import Link from "next/link";

import type { AssetEntry } from "@/game/schemas";
import { cn } from "@/lib/utils";

import type { LocationMarkerState } from "../progress";

/** Theme art for a place's marker. Missing pieces fall back to the emoji and a plain chip. */
export interface LocationMarkerArt {
  /** Blank medallion for places that have no quest state (people, harbour, scenery). */
  blank: AssetEntry | null;
  status: Partial<Record<LocationMarkerState, AssetEntry | null>>;
}

/**
 * One place on an island scene: a round badge that shows the state of the quest there (current
 * pin, finished check, padlock, side-mission scroll) with its name underneath. Places with a page
 * are links. The state comes from the engine; the art never bakes it in.
 */
export function LocationMarker({
  name,
  description,
  emoji,
  x,
  y,
  state,
  href,
  art,
}: {
  name: string;
  description?: string | undefined;
  emoji: string;
  x: number;
  y: number;
  state: LocationMarkerState;
  href?: string;
  art: LocationMarkerArt;
}) {
  const badge = state === "none" ? art.blank : (art.status[state] ?? art.blank);
  const stateWord =
    state === "none"
      ? ""
      : state === "current"
        ? ", in progress"
        : state === "side"
          ? ", side mission"
          : `, ${state}`;
  const content = (
    <>
      <span
        className={cn(
          "relative block size-11 drop-shadow-md sm:size-12",
          state === "current" && "animate-bob",
        )}
      >
        {badge ? (
          <Image src={badge.path} alt="" fill sizes="48px" className="object-contain" aria-hidden />
        ) : null}
        {/* Blank medallions get the kind's emoji; state badges carry their own symbol. */}
        {state === "none" || !badge ? (
          <span className="absolute inset-0 flex items-center justify-center text-lg" aria-hidden>
            {emoji}
          </span>
        ) : null}
      </span>
      <span className="max-w-32 truncate rounded-md bg-pirate-ink/80 px-2 py-0.5 text-xs font-bold text-white">
        {name}
      </span>
    </>
  );
  const classes = cn(
    "absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5",
    href && "focus-visible:ring-4 focus-visible:ring-pirate-gold rounded-xl focus:outline-none",
  );
  const style = { left: `${x}%`, top: `${y}%` };
  if (!href) {
    return (
      <div className={classes} style={style} title={description} aria-label={`${name}${stateWord}`}>
        {content}
      </div>
    );
  }
  return (
    <Link
      href={href}
      className={cn(classes, "min-h-11 min-w-11 transition-transform hover:scale-105")}
      style={style}
      title={description}
      aria-label={`${name}${stateWord}`}
      data-testid="scene-location-link"
      data-state={state}
    >
      {content}
    </Link>
  );
}
