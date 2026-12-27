import type { AssetEntry } from "@/game/schemas";
import { cn } from "@/lib/utils";

import { NamePlate } from "./name-plate";

/**
 * The product logo sign with the loaded quest pack's name drawn on its blank ribbon. The sign art
 * comes from the theme; this component only places the text, so a different pack (for example a
 * Space adventure) supplies its own art, ribbon geometry and name without any change here.
 * Falls back to plain text when the theme has no logo art.
 */
export function BrandLockup({
  productName,
  packName,
  logo,
  panel,
  textClassName,
  className,
}: {
  productName: string;
  packName: string;
  logo: AssetEntry | null;
  /** Where the logo's blank ribbon sits, as CSS percentages of the art (supplied by the theme). */
  panel: { left: string; right: string; top: string; bottom: string };
  textClassName?: string;
  className?: string;
}) {
  if (!logo) {
    return (
      <p className={cn("leading-tight", className)}>
        <span className="block text-sm font-black tracking-wide uppercase">{productName}</span>
        <span className="block text-xs">{packName}</span>
      </p>
    );
  }
  return (
    <div className={cn("relative", className)} data-testid="brand-lockup">
      <NamePlate
        asset={logo}
        panel={panel}
        textClassName={cn("tracking-wide uppercase", textClassName)}
        fontCqw={7.5}
        priority
        className="max-w-none"
      >
        {packName}
      </NamePlate>
      <span className="sr-only">{productName}</span>
    </div>
  );
}
