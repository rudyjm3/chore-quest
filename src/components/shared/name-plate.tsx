import Image from "next/image";
import type { ReactNode } from "react";

import type { AssetEntry } from "@/game/schemas";
import { cn } from "@/lib/utils";

/**
 * A hanging sign with an empty inset panel; the text is drawn here by the app, never baked into the
 * art. The text area is the plate's blank panel (placed by the theme through `panel`), sized in container-query units so a name always
 * fits on one line however wide the plate is. Falls back to a plain bordered label without art.
 */
export function NamePlate({
  asset,
  panel,
  textClassName,
  fontCqw = 9,
  priority = false,
  children,
  className,
}: {
  asset: AssetEntry | null;
  /** Where the art's blank panel sits, as CSS percentages of the plate (supplied by the theme). */
  panel: { left: string; right: string; top: string; bottom: string };
  /** Text colour and any other type styling for the panel (supplied by the theme). */
  textClassName?: string;
  /** Text size as a percentage of the plate width (container-query units). */
  fontCqw?: number;
  /** Load the art eagerly (above-the-fold plates such as the logo). */
  priority?: boolean;
  children: ReactNode;
  className?: string;
}) {
  if (!asset) {
    return (
      <p
        className={cn(
          "rounded-xl border-2 border-border bg-muted px-4 py-2 text-center font-black",
          className,
        )}
      >
        {children}
      </p>
    );
  }
  return (
    <div
      className={cn("@container relative mx-auto w-full max-w-md", className)}
      style={{ aspectRatio: `${asset.width} / ${asset.height}` }}
    >
      <Image
        src={asset.path}
        alt=""
        fill
        priority={priority}
        sizes="(max-width: 448px) 100vw, 448px"
        className="object-contain"
        aria-hidden
      />
      <p
        className={cn(
          "absolute flex items-center justify-center overflow-hidden px-[2%] text-center leading-none font-black",
          textClassName,
        )}
        style={{ ...panel, fontSize: `${fontCqw}cqw` }}
      >
        <span className="truncate">{children}</span>
      </p>
    </div>
  );
}
