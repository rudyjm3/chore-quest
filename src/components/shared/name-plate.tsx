import Image from "next/image";
import type { ReactNode } from "react";

import type { AssetEntry } from "@/game/schemas";
import { cn } from "@/lib/utils";

/**
 * A hanging sign with an empty inset panel; the text is drawn here by the app, never baked into the
 * art. The text area is the plate's blank panel, sized in container-query units so a name always
 * fits on one line however wide the plate is. Falls back to a plain bordered label without art.
 */
export function NamePlate({
  asset,
  children,
  className,
}: {
  asset: AssetEntry | null;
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
        sizes="(max-width: 448px) 100vw, 448px"
        className="object-contain"
        aria-hidden
      />
      {/* The blank panel spans x 5.6-94.4% and y 38-84% of the plate art. */}
      <p
        className="absolute flex items-center justify-center overflow-hidden px-[2%] text-center leading-none font-black text-pirate-wood-dark"
        style={{ left: "7%", right: "7%", top: "39%", bottom: "17%", fontSize: "9cqw" }}
      >
        <span className="truncate">{children}</span>
      </p>
    </div>
  );
}
