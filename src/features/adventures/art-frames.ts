/** Theme palette for the shared artwork frames (`LocationArt`, `SceneBanner`), so the shared components stay theme-neutral. */
export const ART_FRAMES = {
  pirate: {
    banner: "border-pirate-wood bg-pirate-sea",
    header: "border-pirate-wood bg-pirate-sea",
    thumb: "border-pirate-wood/30 bg-pirate-sea",
    celebration: "rounded-3xl border-4 border-pirate-gold bg-pirate-gold/30",
    rays: "text-pirate-gold",
    /** Blank panel of `ui.nameplate` (x 5.6-94.4%, y 38-84% of the art) and its text colour. */
    /**
     * Where the player's ship is moored in each island scene: x and waterline y in percent of the
     * scene, and the sprite box width (the hull fills about 55% of the box). Islands with no open
     * water (the jungle) have no entry, so no ship is drawn there.
     */
    dockedShip: {
      "home-port": { x: 72, y: 75, width: 30 },
      "parrot-island": { x: 85, y: 97, width: 28 },
      "shipwreck-cove": { x: 70, y: 93, width: 32 },
      "skull-reef": { x: 55, y: 97, width: 28 },
      "treasure-island": { x: 90, y: 99, width: 22 },
    } as Record<string, { x: number; y: number; width: number }>,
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
