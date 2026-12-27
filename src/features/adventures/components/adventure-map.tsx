import Image from "next/image";

import { FogBank } from "@/components/shared/fog-bank";
import { MapMarker, type MapMarkerArt, type MarkerState } from "@/components/shared/map-marker";
import { ART_FRAMES } from "@/features/adventures/art-frames";
import { MAX_STARS } from "@/features/adventures/progress";
import { getAssetManifest } from "@/game/themes";
import { cn } from "@/lib/utils";

export interface MapChapter {
  key: string;
  title: string;
  status: "LOCKED" | "UNLOCKED" | "IN_PROGRESS" | "COMPLETED";
  definitionStatus: "PLAYABLE" | "PLACEHOLDER";
  mapMarker: { x: number; y: number };
  isCurrent: boolean;
  /** Stars earned (0-3), from `islandStars`. */
  stars: number;
}

function markerState(chapter: MapChapter): MarkerState {
  if (chapter.status === "COMPLETED") return "completed";
  if (chapter.status === "LOCKED") return "locked";
  return chapter.isCurrent ? "current" : "unlocked";
}

/** Island art width as a share of the map width (art is square, baseline at 950/1024). */
const ISLAND_WIDTH = "min(15%, 160px)";
const ISLAND_BASELINE_PERCENT = (950 / 1024) * 100;
/** Marker offset (percent of map height) so the dot and label sit just below the island baseline. */
const MARKER_OFFSET_Y = 4;

/**
 * World map: a background image and one decorative island per chapter, all from the
 * asset manifest, plus positioned markers. Marker state is data-driven and
 * independent of the artwork; locked islands are dimmed with CSS and veiled in mist (`ui.fog`).
 */
export function AdventureMap({ themeKey, chapters }: { themeKey: string; chapters: MapChapter[] }) {
  const manifest = getAssetManifest(themeKey);
  const background = manifest?.assets.find((a) => a.id === "map.world");
  const find = (id: string) => manifest?.assets.find((a) => a.id === id) ?? null;
  const markerArt: MapMarkerArt = {
    plate: find("ui.nameplate"),
    panel: ART_FRAMES.pirate.namePlate.panel,
    textClassName: ART_FRAMES.pirate.namePlate.text,
    status: {
      completed: find("ui.status.completed"),
      current: find("ui.status.current"),
      locked: find("ui.status.locked"),
    },
    starFull: find("ui.star.full"),
    starEmpty: find("ui.star.empty"),
  };
  const fog = manifest?.assets.find((a) => a.id === "ui.fog") ?? null;
  return (
    // Small screens scroll the map sideways so the name plates stay readable; wider screens fit it.
    <div className="overflow-x-auto rounded-3xl pb-1">
      <div
        className="@container relative aspect-video w-full min-w-[680px] overflow-hidden rounded-3xl border-4 border-pirate-wood bg-pirate-sea shadow-xl"
        data-testid="adventure-map"
      >
        {background ? (
          <Image
            src={background.path}
            alt={background.alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover"
          />
        ) : null}
        {chapters.map((chapter) => {
          const island = manifest?.assets.find((a) => a.id === `island.${chapter.key}`);
          if (!island) return null;
          return (
            <div
              key={`island-${chapter.key}`}
              aria-hidden
              data-testid="map-island"
              className="pointer-events-none absolute aspect-square"
              style={{
                left: `${chapter.mapMarker.x}%`,
                top: `${chapter.mapMarker.y}%`,
                width: ISLAND_WIDTH,
                transform: `translate(-50%, -${ISLAND_BASELINE_PERCENT}%)`,
              }}
            >
              <Image
                src={island.path}
                alt=""
                fill
                sizes="(max-width: 1024px) 15vw, 160px"
                className={cn(
                  "object-contain drop-shadow-md",
                  chapter.status === "LOCKED" && "opacity-80 brightness-75 grayscale",
                )}
              />
              {chapter.status === "LOCKED" ? (
                // Mist hides the island but not entirely: a child can still see something is out there.
                <FogBank
                  asset={fog}
                  className="top-[-8%] left-[-30%] w-[160%] max-w-none opacity-85"
                />
              ) : null}
            </div>
          );
        })}
        {chapters.map((chapter) => (
          <MapMarker
            key={chapter.key}
            x={chapter.mapMarker.x}
            y={chapter.mapMarker.y + MARKER_OFFSET_Y}
            label={chapter.title}
            state={markerState(chapter)}
            href={chapter.status === "LOCKED" ? undefined : `/child/adventure/${chapter.key}`}
            stars={chapter.stars}
            maxStars={MAX_STARS}
            art={markerArt}
          />
        ))}
      </div>
    </div>
  );
}
