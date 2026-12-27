import { crewCampSceneSchema } from "@/game/schemas";

/**
 * Where each wearable slot sits on the pirate ship in the crew-camp scene (ADR 0018). All five ship
 * tiers share one rig (identical mast, flag, sail and deck geometry), so one set of anchors fits every
 * tier. Percent of the 4:3 art box (640x480 px art): head = mast finial (288,56), sail = sail centre
 * (326,248), deck = open deck by the hatch (280,356), flag = fly end of the pennant (390,100).
 */
export const pirateCrewCampScene = crewCampSceneSchema.parse({
  shipAssetId: "ship.starter",
  slots: {
    head: { x: 45, y: 12, label: "Head" },
    sail: { x: 51, y: 52, label: "Sail" },
    deck: { x: 44, y: 74, label: "Deck" },
    flag: { x: 61, y: 21, label: "Flag" },
  },
});
