import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FogBank } from "@/components/shared/fog-bank";
import { QuestCard } from "@/components/shared/quest-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { ShipSprite } from "@/components/shared/ship-sprite";
import { RewardChest } from "@/features/adventures/components/reward-chest";
import { IslandProgressCard } from "@/features/adventures/components/island-progress-card";
import { LocationMarker } from "@/features/adventures/components/location-marker";
import { islandProgress, locationMarkerState } from "@/features/adventures/progress";
import { getCrewCamp } from "@/server/services/crew-camp.service";
import { PuzzlePanel } from "@/features/adventures/components/puzzle-panel";
import { locationHasPage, puzzleWaitingFor } from "@/features/adventures/location-view";
import { ART_FRAMES } from "@/features/adventures/art-frames";
import { adventureThemes, getAsset, getAssetManifest, getItemAsset } from "@/game/themes";
import { prisma } from "@/lib/db/prisma";
import { requireChildContext } from "@/server/policies/context";
import { getAdventureState } from "@/server/services/adventure.service";
import { ensureAdventureProgressForChild } from "@/server/services/chapter-unlock.service";

export default async function ChapterPage({ params }: PageProps<"/child/adventure/[chapterKey]">) {
  const { chapterKey } = await params;
  const ctx = await requireChildContext();
  // Quests added to a chapter after this child unlocked it get their progress rows here (ADR 0019).
  await ensureAdventureProgressForChild(prisma, ctx, "pirate");
  const [state, camp] = await Promise.all([
    getAdventureState(prisma, ctx, "pirate"),
    getCrewCamp(prisma, ctx, "pirate"),
  ]);
  const chapter = state.chapters.find((c) => c.key === chapterKey);
  if (!chapter) notFound();

  const manifest = getAssetManifest(state.adventure.themeKey);
  const scene = chapter.sceneAssetKey
    ? manifest?.assets.find((a) => a.id === chapter.sceneAssetKey)
    : undefined;
  // Each puzzle is paired with the quest objective that uses it (display gate only; the server re-checks).
  const puzzleObjectives =
    chapter.status === "LOCKED" ? [] : chapter.quests.flatMap((q) => q.objectives);

  const themeKey = state.adventure.themeKey;
  const progress = islandProgress(chapter.quests);
  const piecesNeeded =
    Math.max(
      0,
      ...(adventureThemes[themeKey]?.definition.chapters.flatMap((c) =>
        c.config.unlock.requires.flatMap((r) =>
          r.type === "ITEM" && r.itemKey === "map-fragment" ? [r.quantity] : [],
        ),
      ) ?? []),
    ) || null;
  const markerArt = {
    blank: getAsset(themeKey, "ui.marker"),
    status: {
      current: getAsset(themeKey, "ui.status.current"),
      completed: getAsset(themeKey, "ui.status.completed"),
      locked: getAsset(themeKey, "ui.status.locked"),
      side: getAsset(themeKey, "ui.status.side-mission"),
    },
  };
  // The player's ship rests in the water of islands that have open water for it.
  const mooring = ART_FRAMES.pirate.dockedShip[chapter.key];
  const ship = camp.started ? getItemAsset(themeKey, camp.ship?.iconKey) : null;
  const sailing = getItemAsset(themeKey, `${camp.ship?.iconKey ?? ""}.sailing`);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/child/adventure">← Map</Link>
        </Button>
        <StatusBadge status={chapter.status} />
      </div>
      <header>
        <p className="text-xs font-bold tracking-widest text-pirate-wood uppercase">
          Chapter {chapter.sortOrder}
        </p>
        <h1 className="text-3xl font-black">{chapter.title}</h1>
        <p className="text-muted-foreground">{chapter.subtitle}</p>
      </header>

      {chapter.status === "LOCKED" ? (
        <div
          className="relative overflow-hidden rounded-3xl border-4 border-pirate-wood bg-pirate-sea px-6 py-10"
          data-testid="chapter-locked"
        >
          <FogBank
            asset={getItemAsset(state.adventure.themeKey, "ui.fog")}
            className="inset-0 size-full max-w-none object-cover"
          />
          <p className="relative mx-auto max-w-md rounded-2xl border-2 border-pirate-wood bg-pirate-parchment/90 p-4 text-center text-lg">
            🔒 This island is still hidden in the mist. Finish earlier chapters first!
          </p>
        </div>
      ) : null}

      {chapter.status !== "LOCKED" ? (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_16rem]">
          <div
            className="relative aspect-video w-full overflow-hidden rounded-3xl border-4 border-pirate-wood bg-pirate-sea"
            data-testid="chapter-scene"
          >
            {scene ? (
              <Image
                src={scene.path}
                alt={scene.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-cover"
              />
            ) : null}
            {ship && mooring ? (
              // Moored at the island: sways on the water, sails flap in the strip.
              <span
                className="animate-sway pointer-events-none absolute block aspect-4/3 origin-bottom"
                style={{
                  left: `${mooring.x}%`,
                  top: `${mooring.y}%`,
                  width: `${mooring.width}%`,
                  translate: "-50% -96%",
                }}
                data-testid="docked-ship"
              >
                <ShipSprite ship={ship} sailing={sailing} />
              </span>
            ) : null}
            {chapter.locations.map((location) => (
              <LocationMarker
                key={location.key}
                name={location.name}
                description={location.description}
                emoji={
                  location.kind === "npc"
                    ? "🧑‍✈️"
                    : location.kind === "shop"
                      ? "🏪"
                      : location.kind === "puzzle"
                        ? "🧩"
                        : "📍"
                }
                x={location.position.x}
                y={location.position.y}
                state={locationMarkerState(location, chapter.quests)}
                {...(locationHasPage(location)
                  ? { href: `/child/adventure/${chapter.key}/${location.key}` }
                  : {})}
                art={markerArt}
              />
            ))}
          </div>
          <IslandProgressCard
            islandName={chapter.title}
            done={progress.done}
            total={progress.total}
            coins={chapter.rewards.coins}
            xp={chapter.rewards.xp}
            pieces={state.inventory["map-fragment"] ?? 0}
            piecesNeeded={piecesNeeded}
            icon={getAsset(themeKey, "ui.menu.map")}
          />
        </div>
      ) : null}

      {chapter.definitionStatus === "PLACEHOLDER" && chapter.status !== "LOCKED" ? (
        <p className="rounded-3xl border-4 border-dashed border-pirate-wood/50 p-6 text-center">
          🚧 This chapter is still being charted by the mapmakers. Check back soon!
        </p>
      ) : null}

      {chapter.status === "COMPLETED" ? (
        <RewardChest
          chapterId={chapter.id}
          claimed={chapter.rewardClaimed}
          chapterTitle={chapter.title}
          coins={chapter.rewards.coins}
          xp={chapter.rewards.xp}
          items={chapter.rewards.items.map((i) => ({
            key: i.itemKey,
            name: state.itemNames[i.itemKey] ?? i.itemKey.replaceAll("-", " "),
            quantity: i.quantity,
            asset: getItemAsset(state.adventure.themeKey, `item.${i.itemKey}`),
          }))}
          closedChest={getItemAsset(state.adventure.themeKey, "ui.reward-chest-closed")}
          openChest={getItemAsset(state.adventure.themeKey, "ui.reward-chest-open")}
          helper={getItemAsset(state.adventure.themeKey, "character.captain.joyful")}
          finale={state.chapters.at(-1)?.key === chapter.key}
          stageClassName={ART_FRAMES.pirate.celebration}
          raysClassName={ART_FRAMES.pirate.rays}
        />
      ) : null}
      {chapter.rewardClaimed ? (
        <p className="text-center text-sm text-muted-foreground">Chapter reward claimed ✅</p>
      ) : null}

      <section className="space-y-3" data-testid="quests">
        {chapter.quests.map((quest) => (
          <QuestCard
            key={quest.key}
            title={quest.title}
            description={quest.description}
            kind={quest.kind}
            status={quest.status}
            objectives={quest.objectives}
          />
        ))}
      </section>

      {chapter.status === "LOCKED"
        ? null
        : chapter.puzzles.map((puzzle) => {
            const objective = puzzleObjectives.find(
              (o) => o.type === "COMPLETE_PUZZLE" && o.puzzleKey === puzzle.key,
            );
            const owner = objective
              ? chapter.quests.find((q) =>
                  q.objectives.some((o) => o.key === objective.key && o.puzzleKey === puzzle.key),
                )
              : undefined;
            const waitingFor =
              owner && objective ? puzzleWaitingFor(chapter.quests, owner, objective) : null;
            return (
              <PuzzlePanel
                key={puzzle.id}
                ctx={ctx}
                adventureKey={state.adventure.key}
                themeKey={state.adventure.themeKey}
                chapterKey={chapter.key}
                puzzleKey={puzzle.key}
                available={objective?.available ?? true}
                waitingFor={waitingFor}
                inventory={state.inventory}
                itemNames={state.itemNames}
              />
            );
          })}
    </div>
  );
}
