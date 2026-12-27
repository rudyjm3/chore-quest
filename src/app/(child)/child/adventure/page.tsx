import { CelebrationStage } from "@/components/shared/celebration-stage";
import { ThemeArt } from "@/components/shared/theme-art";
import { ResourceCounter } from "@/components/shared/resource-counter";
import { StartAdventureButton } from "@/features/adventures/components/adventure-actions";
import { ART_FRAMES } from "@/features/adventures/art-frames";
import { AdventureMap } from "@/features/adventures/components/adventure-map";
import { IslandProgressCard } from "@/features/adventures/components/island-progress-card";
import { islandProgress, islandStars } from "@/features/adventures/progress";
import { adventureThemes, getAsset, getItemAsset } from "@/game/themes";
import { prisma } from "@/lib/db/prisma";
import { requireChildContext } from "@/server/policies/context";
import { getAdventureState } from "@/server/services/adventure.service";

export const metadata = { title: "Adventure" };
const ADVENTURE_KEY = "pirate";

export default async function AdventurePage() {
  const ctx = await requireChildContext();
  const state = await getAdventureState(prisma, ctx, ADVENTURE_KEY);
  const currentKey = state.chapters
    .filter((c) => c.status === "UNLOCKED" || c.status === "IN_PROGRESS")
    .at(-1)?.key;

  const focus = state.chapters.find((c) => c.key === currentKey) ?? state.chapters.at(-1);
  const focusProgress = focus ? islandProgress(focus.quests) : { done: 0, total: 0 };
  // The most map pieces any island's unlock asks for, read from the theme's own definition.
  const piecesNeeded =
    Math.max(
      0,
      ...(adventureThemes[state.adventure.themeKey]?.definition.chapters.flatMap((c) =>
        c.config.unlock.requires.flatMap((r) =>
          r.type === "ITEM" && r.itemKey === "map-fragment" ? [r.quantity] : [],
        ),
      ) ?? []),
    ) || null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-bold tracking-widest text-pirate-wood uppercase">
            Pirate Adventure
          </p>
          <h1 className="text-2xl font-black">{state.adventure.title}</h1>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <ResourceCounter icon="🧭" label="Level" value={state.level} />
          <ResourceCounter
            icon="🗺️"
            label="Map fragments"
            value={state.inventory["map-fragment"] ?? 0}
          />
          <ResourceCounter
            icon="📦"
            label="Supply crates"
            value={state.inventory["supply-crate"] ?? 0}
          />
          <ResourceCounter
            icon="🪶"
            label="Compass feathers"
            value={state.inventory["compass-feather"] ?? 0}
          />
        </div>
      </div>
      {state.campaignComplete ? (
        <CelebrationStage
          className={ART_FRAMES.pirate.celebration}
          raysClassName={ART_FRAMES.pirate.rays}
        >
          <div
            className="flex flex-col items-center gap-2 p-5 text-center"
            data-testid="campaign-complete"
          >
            <ThemeArt
              asset={getItemAsset(state.adventure.themeKey, "ui.reward-chest-open")}
              className="cq-pop size-40 object-contain"
            />
            <p className="text-xl font-black">🏴‍☠️ Adventure complete!</p>
            <p className="text-sm">
              You found Blackbeard&apos;s treasure and finished every chapter. Legend of Blackbeard
              Bay!
            </p>
          </div>
        </CelebrationStage>
      ) : null}
      {!state.started ? (
        <div className="flex flex-col items-center gap-4 rounded-3xl border-4 border-pirate-wood bg-pirate-parchment p-8 text-center">
          <p className="text-lg">The captain is looking for a crew. Ready to sail?</p>
          <StartAdventureButton adventureKey={ADVENTURE_KEY} />
        </div>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <AdventureMap
          themeKey={state.adventure.themeKey}
          chapters={state.chapters.map((c) => ({
            key: c.key,
            title: c.title,
            status: c.status,
            definitionStatus: c.definitionStatus,
            mapMarker: c.mapMarker,
            isCurrent: c.key === currentKey,
            stars: islandStars(islandProgress(c.quests), c.status),
          }))}
        />
        {focus ? (
          <IslandProgressCard
            islandName={focus.title}
            done={focusProgress.done}
            total={focusProgress.total}
            coins={focus.rewards.coins}
            xp={focus.rewards.xp}
            pieces={state.inventory["map-fragment"] ?? 0}
            piecesNeeded={piecesNeeded}
            icon={getAsset(state.adventure.themeKey, "ui.menu.map")}
          />
        ) : null}
      </div>
      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" data-testid="chapter-list">
        {state.chapters.map((c) => (
          <li
            key={c.key}
            className="rounded-2xl border-2 border-pirate-wood/30 bg-pirate-parchment px-4 py-3"
          >
            <p className="font-black">
              {c.sortOrder}. {c.title}
            </p>
            <p className="text-sm text-muted-foreground">{c.subtitle}</p>
            {c.status === "LOCKED" && c.missingRequirements.length > 0 ? (
              <p className="mt-1 text-xs">
                🔒{" "}
                {c.missingRequirements
                  .map((r) =>
                    r.type === "ITEM"
                      ? `Need ${r.quantity > 1 ? `${r.quantity} × ` : ""}${state.itemNames[r.itemKey] ?? r.itemKey.replaceAll("-", " ")}`
                      : r.type === "CHAPTER_COMPLETED"
                        ? `Finish ${r.chapterKey.replaceAll("-", " ")}`
                        : "Locked",
                  )
                  .join(" · ")}
              </p>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
