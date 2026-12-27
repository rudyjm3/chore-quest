import type { MetadataRoute } from "next";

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
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
