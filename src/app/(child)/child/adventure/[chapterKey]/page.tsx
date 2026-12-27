import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FogBank } from "@/components/shared/fog-bank";
import { QuestCard } from "@/components/shared/quest-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { RewardChest } from "@/features/adventures/components/reward-chest";
import { PuzzlePanel } from "@/features/adventures/components/puzzle-panel";
import { locationHasPage, puzzleWaitingFor } from "@/features/adventures/location-view";
import { ART_FRAMES } from "@/features/adventures/art-frames";
import { getAssetManifest, getItemAsset } from "@/game/themes";
import { prisma } from "@/lib/db/prisma";
import { requireChildContext } from "@/server/policies/context";
import { getAdventureState } from "@/server/services/adventure.service";
import { ensureAdventureProgressForChild } from "@/server/services/chapter-unlock.service";

export default async function ChapterPage({ params }: PageProps<"/child/adventure/[chapterKey]">) {
  const { chapterKey } = await params;
  const ctx = await requireChildContext();
  // Quests added to a chapter after this child unlocked it get their progress rows here (ADR 0019).
  await ensureAdventureProgressForChild(prisma, ctx, "pirate");
  const state = await getAdventureState(prisma, ctx, "pirate");
  const chapter = state.chapters.find((c) => c.key === chapterKey);
  if (!chapter) notFound();

  const manifest = getAssetManifest(state.adventure.themeKey);
  const scene = chapter.sceneAssetKey
    ? manifest?.assets.find((a) => a.id === chapter.sceneAssetKey)
    : undefined;
  // Each puzzle is paired with the quest objective that uses it (display gate only; the server re-checks).
  const puzzleObjectives =
    chapter.status === "LOCKED" ? [] : chapter.quests.flatMap((q) => q.objectives);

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
          {chapter.locations.map((location) => {
            const label = (
              <>
                {location.kind === "npc"
                  ? "🧑‍✈️ "
                  : location.kind === "shop"
                    ? "🏪 "
                    : location.kind === "puzzle"
                      ? "🧩 "
                      : "📍 "}
                {location.name}
              </>
            );
            const position = { left: `${location.position.x}%`, top: `${location.position.y}%` };
            const base =
              "absolute -translate-x-1/2 -translate-y-1/2 rounded-xl bg-pirate-ink/80 px-2 py-1 text-xs font-bold text-white";
            return locationHasPage(location) ? (
              <Link
                key={location.key}
                href={`/child/adventure/${chapter.key}/${location.key}`}
                className={`${base} flex min-h-11 min-w-11 items-center justify-center bg-pirate-gold! text-pirate-ink! ring-2 ring-white focus-visible:ring-4`}
                style={position}
                title={location.description}
                data-testid="scene-location-link"
              >
                <span className="animate-bob inline-block" aria-hidden="true">
                  ✨
                </span>
                {label}
              </Link>
            ) : (
              <div
                key={location.key}
                className={base}
                style={position}
                title={location.description}
              >
                {label}
              </div>
            );
          })}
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
