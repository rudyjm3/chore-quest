/** Theme palette for the shared artwork frames (`LocationArt`, `SceneBanner`), so the shared components stay theme-neutral. */
export const ART_FRAMES = {
  pirate: {
    banner: "border-pirate-wood bg-pirate-sea",
    header: "border-pirate-wood bg-pirate-sea",
    thumb: "border-pirate-wood/30 bg-pirate-sea",
    celebration: "rounded-3xl border-4 border-pirate-gold bg-pirate-gold/30",
    rays: "text-pirate-gold",
  },
} as const;
