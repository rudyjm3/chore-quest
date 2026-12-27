/**
 * How the pirate quest pack presents itself under the product logo. The product is "Chore Quests";
 * each quest pack (this one, a future Space pack, ...) supplies its own pack name and logo art, so
 * the subtitle under the logo always names the pack that is loaded.
 */
export const pirateBranding = {
  packName: "Pirate Crew",
  /** Manifest id of the logo sign (its ribbon is blank; the app draws the pack name on it). */
  logoAssetId: "ui.logo",
} as const;
