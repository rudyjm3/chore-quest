import Image from "next/image";

import { getAsset } from "@/game/themes";

/** Hero banner for a theme scene from the asset manifest. Loaded eagerly: it is the page's hero. */
export function SceneBanner({ themeKey, assetId }: { themeKey: string; assetId: string }) {
  const asset = getAsset(themeKey, assetId);
  if (!asset) return null;
  return (
    <div
      className="relative aspect-video w-full overflow-hidden rounded-3xl border-4 border-pirate-wood bg-pirate-sea shadow-xl"
      data-testid="scene-banner"
    >
      <Image
        src={asset.path}
        alt={asset.alt}
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 1024px"
        className="object-cover"
      />
    </div>
  );
}
