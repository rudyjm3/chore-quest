import Image from "next/image";

import type { AssetEntry } from "@/game/schemas";

/** A manifest picture, or nothing when the theme has no art for it. Decorative: the caller's text carries the meaning. */
export function ThemeArt({ asset, className }: { asset: AssetEntry | null; className?: string }) {
  if (!asset) return null;
  return (
    <Image
      src={asset.path}
      alt=""
      width={asset.width}
      height={asset.height}
      className={className}
    />
  );
}
