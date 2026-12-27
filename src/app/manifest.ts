import type { MetadataRoute } from "next";

import { brandAssets } from "@/lib/brand-assets";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Chore Quest",
    short_name: "Chore Quest",
    description: "Turn everyday chores into adventures.",
    start_url: "/",
    display: "standalone",
    background_color: "#12304a",
    theme_color: "#2f5d8a",
    icons: [
      ...[brandAssets.icon192, brandAssets.icon512].map((a) => ({
        src: a.path,
        sizes: `${a.width}x${a.height}`,
        type: "image/png",
      })),
      {
        src: brandAssets.maskable512.path,
        sizes: `${brandAssets.maskable512.width}x${brandAssets.maskable512.height}`,
        type: "image/png",
        purpose: "maskable" as const,
      },
    ],
  };
}
