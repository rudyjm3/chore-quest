import Image from "next/image";

import { getAsset } from "@/game/themes";
import { cn } from "@/lib/utils";

/**
 * A location illustration looked up from the theme's asset manifest (never a hard-coded path).
 * `header` is the rounded banner under a location page title; `thumb` is the decorative card
 * thumbnail on the Home Port hub (the link text already names the place, so its alt is empty).
 * Framing uses theme-neutral tokens; callers pass the theme palette through `className` (see
 * `src/features/adventures/art-frames.ts`). Renders nothing when the theme has no such asset.
 */
export function LocationArt({
  themeKey,
  assetId,
  variant,
  className,
}: {
  themeKey: string;
  assetId: string;
  variant: "header" | "thumb";
  className?: string;
}) {
  const asset = getAsset(themeKey, assetId);
  if (!asset) return null;
  const isHeader = variant === "header";
  return (
    <div
      className={cn(
        "relative aspect-3/2 w-full overflow-hidden",
        isHeader
          ? "rounded-3xl border-4 border-border bg-muted shadow-md lg:aspect-auto lg:h-72"
          : "rounded-xl border-2 border-border bg-muted",
        className,
      )}
      data-testid={isHeader ? "location-art" : undefined}
    >
      <Image
        src={asset.path}
        alt={isHeader ? asset.alt : ""}
        fill
        sizes={isHeader ? "(max-width: 1024px) 100vw, 1024px" : "(max-width: 640px) 100vw, 320px"}
        className="object-cover"
      />
    </div>
  );
}
