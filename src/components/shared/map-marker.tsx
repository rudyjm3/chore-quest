import Image from "next/image";
import Link from "next/link";

import type { AssetEntry } from "@/game/schemas";
import { cn } from "@/lib/utils";

import { NamePlate } from "./name-plate";

export type MarkerState = "locked" | "unlocked" | "current" | "completed";

/** Theme art for a marker, all optional: whatever is missing falls back to a plain text label. */
export interface MapMarkerArt {
  plate: AssetEntry | null;
  /** Where the plate art's blank panel sits, as CSS percentages (supplied by the theme). */
  panel: { left: string; right: string; top: string; bottom: string };
  textClassName?: string;
  /** Small badge per state (completed check, current pin, locked padlock); other states show none. */
  status: Partial<Record<MarkerState, AssetEntry | null>>;
  starFull: AssetEntry | null;
  starEmpty: AssetEntry | null;
}

const STATE_WORD: Record<MarkerState, string> = {
  locked: "locked",
  unlocked: "unlocked",
  current: "current",
  completed: "completed",
};

/**
 * Interactive world-map marker positioned in percent coordinates so artwork can change size
 * freely: the island's name plate with a small state badge on its corner and stars underneath.
 * State is drawn here from data, never baked into the art. Sizes use container-query units, so the
 * parent map must be a size container (`@container`).
 */
export function MapMarker({
  x,
  y,
  label,
  state,
  href,
  stars = 0,
  maxStars = 3,
  art,
}: {
  x: number;
  y: number;
  label: string;
  state: MarkerState;
  href?: string;
  stars?: number;
  maxStars?: number;
  art?: MapMarkerArt | null;
}) {
  const classes = cn(
    "absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus:outline-none",
    "focus-visible:ring-4 focus-visible:ring-pirate-gold rounded-xl",
    state === "locked" && "opacity-85",
  );
  const badge = art?.status[state] ?? null;
  const showStars = Boolean(art?.starFull && art.starEmpty);
  const content = art?.plate ? (
    <>
      <span className="relative block w-[min(19cqw,160px)]">
        <NamePlate
          asset={art.plate}
          panel={art.panel}
          textClassName={art.textClassName}
          fontCqw={8.5}
          className="max-w-none"
        >
          {label}
        </NamePlate>
        {badge ? (
          <Image
            src={badge.path}
            alt=""
            width={32}
            height={32}
            aria-hidden
            className={cn(
              "absolute -top-[18%] -right-[6%] w-[17%] max-w-8 drop-shadow",
              state === "current" && "animate-bob",
            )}
          />
        ) : null}
      </span>
      {showStars ? (
        <span className="-mt-[2%] flex gap-[2%]" aria-hidden data-testid="map-stars">
          {Array.from({ length: maxStars }, (_, i) => {
            const star = i < stars ? art.starFull : art.starEmpty;
            return star ? (
              <Image
                key={i}
                src={star.path}
                alt=""
                width={24}
                height={24}
                className="w-[min(3.6cqw,22px)] drop-shadow"
              />
            ) : null;
          })}
        </span>
      ) : null}
    </>
  ) : (
    <span className="rounded-md bg-pirate-ink/80 px-2 py-0.5 text-xs font-semibold text-white">
      {state === "completed" ? "✓ " : state === "locked" ? "🔒 " : ""}
      {label}
    </span>
  );
  // Keep the plate inside the map even for islands near an edge.
  const style = { left: `clamp(10%, ${x}%, 90%)`, top: `${y}%` };
  const aria = `${label} (${STATE_WORD[state]}${showStars ? `, ${stars} of ${maxStars} stars` : ""})`;
  if (!href) {
    return (
      <div
        className={classes}
        style={style}
        data-testid="map-marker"
        data-state={state}
        aria-label={aria}
      >
        {content}
      </div>
    );
  }
  return (
    <Link
      href={href}
      className={cn(classes, "group transition-transform hover:scale-105 focus-visible:scale-105")}
      style={style}
      data-testid="map-marker"
      data-state={state}
      aria-label={aria}
    >
      {content}
    </Link>
  );
}
