/**
 * Theme-independent brand artwork manifest. Brand art (wordmark, emblem, app icons) belongs to the
 * product, not to an adventure theme, so it is not part of a theme's asset manifest. Components
 * and the web manifest read paths, sizes and alt text from here instead of hard-coding them.
 */
export const brandAssets = {
  wordmark: {
    path: "/brand/wordmark.png",
    width: 1600,
    height: 400,
    alt: "Chore Quest",
  },
  emblem: {
    path: "/brand/emblem.png",
    width: 1024,
    height: 1024,
    alt: "Chore Quest emblem",
  },
  icon192: { path: "/brand/icon-192.png", width: 192, height: 192, alt: "Chore Quest app icon" },
  icon512: { path: "/brand/icon-512.png", width: 512, height: 512, alt: "Chore Quest app icon" },
  maskable512: {
    path: "/brand/maskable-512.png",
    width: 512,
    height: 512,
    alt: "Chore Quest app icon",
  },
} as const;
