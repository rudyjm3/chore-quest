import { crewCampSceneSchema } from "@/game/schemas";

/**
 * Where each wearable slot sits on the pirate ship in the crew-camp scene (ADR 0018). All five ship
 * tiers share one rig (identical mast, flag, sail and deck geometry), so one set of anchors fits every
 * tier. Percent of the 4:3 art box (640x480 px art): head = mast finial (288,56), sail = sail centre
 * (326,248), deck = open deck by the hatch (280,356), flag = fly end of the pennant (390,100).
 * `overlay` is where the worn item is drawn on the ship (centre and width, same percent units); the
 * flag overlay is a pennant whose hoist edge sits on the mast (x 290 px), so its centre is 75 px right.
 */
export const pirateCrewCampScene = crewCampSceneSchema.parse({
  shipAssetId: "ship.starter",
  slots: {
    head: { x: 45, y: 12, label: "Head", overlay: { x: 45, y: 8.5, width: 19 } },
    sail: { x: 51, y: 52, label: "Sail", overlay: { x: 56, y: 49, width: 15 } },
    deck: { x: 44, y: 74, label: "Deck", overlay: { x: 44, y: 70, width: 19 } },
    flag: { x: 61, y: 21, label: "Flag", overlay: { x: 57, y: 20.8, width: 23.4 } },
  },
});
