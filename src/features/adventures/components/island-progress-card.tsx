import Image from "next/image";

import type { AssetEntry } from "@/game/schemas";

/**
 * Where the child stands on the island they are working on: main quests finished, what finishing it
 * pays, and how many map pieces they hold. Display only; every number comes from the engine.
 */
export function IslandProgressCard({
  islandName,
  done,
  total,
  coins,
  xp,
  pieces,
  piecesNeeded,
  icon,
}: {
  islandName: string;
  done: number;
  total: number;
  coins: number;
  xp: number;
  /** Map pieces held, and how many the last island needs (null when the theme has no such gate). */
  pieces: number;
  piecesNeeded: number | null;
  icon: AssetEntry | null;
}) {
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <section
      aria-label="Island progress"
      className="space-y-3 self-start rounded-3xl border-4 border-pirate-wood bg-pirate-parchment p-4 shadow-md"
      data-testid="island-progress"
    >
      <div className="flex items-center gap-3">
        {icon ? (
          <Image src={icon.path} alt="" width={44} height={44} className="size-11" aria-hidden />
        ) : null}
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-widest text-pirate-wood uppercase">
            Island progress
          </p>
          <p className="truncate font-black">{islandName}</p>
        </div>
      </div>
      <div>
        <p className="flex items-baseline justify-between text-sm font-bold">
          <span>Main quests</span>
          <span data-testid="island-progress-count">
            {done} / {total}
          </span>
        </p>
        <div
          role="progressbar"
          aria-label={`${islandName} main quests`}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          className="mt-1 h-3 overflow-hidden rounded-full border-2 border-pirate-wood/60 bg-white/60"
        >
          <div
            className="h-full rounded-full bg-pirate-gold transition-[width]"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
      <ul className="flex flex-wrap gap-1.5 text-sm font-semibold">
        <li className="rounded-full border border-pirate-gold/60 bg-white/60 px-2.5 py-1">
          🪙 {coins} <span className="sr-only">coins when the island is complete</span>
        </li>
        <li className="rounded-full border border-pirate-gold/60 bg-white/60 px-2.5 py-1">
          ✨ {xp} <span className="sr-only">XP when the island is complete</span>
        </li>
        <li className="rounded-full border border-pirate-gold/60 bg-white/60 px-2.5 py-1">
          🗺️ {pieces}
          {piecesNeeded ? ` / ${piecesNeeded}` : ""} <span className="sr-only">map pieces</span>
        </li>
      </ul>
      <p className="text-xs text-muted-foreground">
        Finish the main quests to complete the island.
      </p>
    </section>
  );
}
