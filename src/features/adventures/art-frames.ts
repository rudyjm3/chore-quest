/** Theme palette for the shared artwork frames (`LocationArt`, `SceneBanner`), so the shared components stay theme-neutral. */
export const ART_FRAMES = {
  pirate: {
    banner: "border-pirate-wood bg-pirate-sea",
    header: "border-pirate-wood bg-pirate-sea",
    thumb: "border-pirate-wood/30 bg-pirate-sea",
    celebration: "rounded-3xl border-4 border-pirate-gold bg-pirate-gold/30",
    rays: "text-pirate-gold",
    /** Blank panel of `ui.nameplate` (x 5.6-94.4%, y 38-84% of the art) and its text colour. */
    /** Blank ribbon of `ui.logo` (x 15-85%, y 73-87% of the art) where the pack name is drawn. */
    logo: {
      panel: { left: "15%", right: "15%", top: "73%", bottom: "13%" },
      text: "text-pirate-wood-dark",
    },
    namePlate: {
      panel: { left: "7%", right: "7%", top: "39%", bottom: "17%" },
      text: "text-pirate-wood-dark",
    },
  },
} as const;
