import Image from "next/image";

import type { AssetEntry } from "@/game/schemas";
import { cn } from "@/lib/utils";

import { SpriteStrip } from "./sprite-strip";

/**
 * A ship picture that fills its box: the animated sailing strip when the theme has one, the still
 * art otherwise. Place it in a positioned box (and sway that box) to moor or sail the ship.
 */
export function ShipSprite({
  ship,
  sailing,
  className,
}: {
  ship: AssetEntry;
  sailing?: AssetEntry | null;
  className?: string;
}) {
  return sailing?.animation?.kind === "sprite" ? (
    <SpriteStrip asset={sailing} className={cn("size-full", className)} />
  ) : (
    <Image
      src={ship.path}
      alt=""
      width={ship.width}
      height={ship.height}
      className={cn("size-full object-contain", className)}
    />
  );
}
