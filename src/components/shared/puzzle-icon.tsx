import Image from "next/image";

import type { AssetEntry } from "@/game/schemas";
import { cn } from "@/lib/utils";

/**
 * A small decorative picture for a puzzle choice (a symbol, part, tool or board tile). The visible text
 * or accessible name stays on the control, so the icon is always `alt=""`. Renders nothing when the
 * theme has no art for the choice, and the caller falls back to its text.
 */
export function PuzzleIcon({
  asset,
  className,
}: {
  asset: AssetEntry | null | undefined;
  className?: string;
}) {
  if (!asset) return null;
  return (
    <Image
      src={asset.path}
      alt=""
      width={asset.width}
      height={asset.height}
      aria-hidden
      draggable={false}
      className={cn("pointer-events-none shrink-0 select-none", className)}
    />
  );
}
