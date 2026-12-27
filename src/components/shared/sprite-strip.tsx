import type { AssetEntry } from "@/game/schemas";
import { cn } from "@/lib/utils";

/**
 * Plays a horizontal frame strip described by a manifest asset (`animation.kind === "sprite"`).
 * Decorative: the caller provides any accessible text. Frames advance with CSS only, so it works
 * in server components, and `prefers-reduced-motion` shows the first frame (see globals.css).
 * Returns null when the asset is not a usable strip so callers can fall back to a still image.
 */
export function SpriteStrip({
  asset,
  className,
}: {
  asset: AssetEntry | null;
  className?: string;
}) {
  const frames = asset?.animation?.kind === "sprite" ? (asset.animation.frames ?? 0) : 0;
  if (!asset || frames < 2) return null;
  return (
    <span
      aria-hidden
      className={cn("cq-sprite block", className)}
      style={
        {
          aspectRatio: `${asset.width / frames} / ${asset.height}`,
          backgroundImage: `url(${asset.path})`,
          backgroundSize: `${frames * 100}% 100%`,
          "--cq-sprite-duration": `${asset.animation?.durationMs ?? 1000}ms`,
          "--cq-sprite-steps": frames,
        } as React.CSSProperties
      }
    />
  );
}
