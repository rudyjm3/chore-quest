import Image from "next/image";
import Link from "next/link";

import { LocationArt } from "@/components/shared/location-art";
import { SceneBanner } from "@/components/shared/scene-banner";
import { ART_FRAMES } from "@/features/adventures/art-frames";
import { Card, CardContent } from "@/components/ui/card";
import { selectLine } from "@/game/engine";
import { getAsset, getNpcDialogue, getNpcPortraitId } from "@/game/themes";
import { prisma } from "@/lib/db/prisma";
import { todayIn } from "@/lib/utils/dates";
import { requireChildContext } from "@/server/policies/context";
import { getAdventureState } from "@/server/services/adventure.service";

export const metadata = { title: "Home Port" };

const PLACES = [
  {
    href: "/child/port/quest-board",
    art: "location.quest-board",
    title: "Quest board",
    text: "See the quests you are working on.",
  },
  {
    href: "/child/port/dock",
    art: "location.dock",
    title: "Dock",
    text: "Visit your ship and set sail.",
  },
  {
    href: "/child/port/crew-camp",
    art: "location.crew-camp",
    title: "Crew camp",
    text: "Dress up your ship and crew.",
  },
  {
    href: "/child/port/lighthouse",
    art: "location.lighthouse",
    title: "Lighthouse",
    text: "Look out to sea for a hint.",
  },
  {
    href: "/child/port/hidden-cove",
    art: "location.hidden-cove",
    title: "Hidden cove",
    text: "Something glints behind the rocks.",
  },
  {
    href: "/child/supplies",
    art: "location.supply-shop",
    title: "Supply shop",
    text: "Spend your coins on new gear.",
  },
] as const;

const THEME_KEY = "pirate";

export default async function HomePortPage() {
  const ctx = await requireChildContext();
  const [state, family] = await Promise.all([
    getAdventureState(prisma, ctx, "pirate"),
    prisma.family.findUnique({ where: { id: ctx.familyId }, select: { timezone: true } }),
  ]);
  const pip = getNpcDialogue(state.adventure.themeKey, "pip");
  const talk = pip
    ? selectLine(
        pip,
        {
          started: state.started,
          hasUnclaimedChapterReward: state.chapters.some(
            (c) => c.status === "COMPLETED" && !c.rewardClaimed,
          ),
          inventory: state.inventory,
        },
        todayIn(family?.timezone ?? "UTC"),
      )
    : null;
  const portraitId =
    pip && talk ? getNpcPortraitId(state.adventure.themeKey, "pip", talk.situation) : null;
  const portrait = portraitId ? getAsset(state.adventure.themeKey, portraitId) : null;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black">Home Port</h1>
      <SceneBanner
        themeKey={THEME_KEY}
        assetId="scene.home-port"
        className={ART_FRAMES.pirate.banner}
      />
      {pip && talk ? (
        <figure
          className="flex items-start gap-3 rounded-3xl border-4 border-pirate-wood bg-pirate-parchment p-4"
          data-testid="npc-dialogue"
          data-situation={talk.situation}
        >
          {portrait ? (
            <Image
              src={portrait.path}
              alt=""
              width={portrait.width}
              height={portrait.height}
              sizes="80px"
              className="size-20 shrink-0 object-contain"
            />
          ) : null}
          <figcaption className="space-y-1">
            <span className="block text-sm font-bold text-pirate-wood">{pip.name}</span>
            <span className="block text-lg">{talk.line}</span>
          </figcaption>
        </figure>
      ) : null}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" data-testid="port-places">
        {PLACES.map((place) => (
          <li key={place.href}>
            <Link
              href={place.href}
              className="block min-h-11 rounded-2xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <Card className="h-full border-2 border-pirate-wood/30 bg-pirate-parchment">
                <CardContent className="space-y-1">
                  <LocationArt
                    themeKey={THEME_KEY}
                    assetId={place.art}
                    variant="thumb"
                    className={ART_FRAMES.pirate.thumb}
                  />
                  <p className="text-lg font-black">{place.title}</p>
                  <p className="text-sm text-muted-foreground">{place.text}</p>
                </CardContent>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
