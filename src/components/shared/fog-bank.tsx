import Image from "next/image";

import type { AssetEntry } from "@/game/schemas";
import { cn } from "@/lib/utils";

/**
 * Decorative sea mist from a manifest asset. It is absolutely positioned and non-interactive, so
 * the caller decides what it covers (a locked island, a hidden chapter) and how thick it is via
 * `className` (size, position, opacity). Renders nothing when the theme has no fog art.
 */
export function FogBank({ asset, className }: { asset: AssetEntry | null; className?: string }) {
  if (!asset) return null;
  return (
    <Image
      src={asset.path}
      alt=""
      width={asset.width}
      height={asset.height}
      aria-hidden
      data-testid="fog-bank"
      className={cn("pointer-events-none absolute select-none", className)}
    />
  );
}
