/**
 * Pure island-progress rules for the map (no I/O). They only read what `getAdventureState` returns.
 */
export interface QuestLike {
  kind: "MAIN" | "SIDE";
  status: string;
}

/** Main quests finished (completed or claimed) out of all main quests on the island. */
export function islandProgress(quests: QuestLike[]): { done: number; total: number } {
  const main = quests.filter((q) => q.kind === "MAIN");
  const done = main.filter((q) => q.status === "COMPLETED" || q.status === "CLAIMED").length;
  return { done, total: main.length };
}

export const MAX_STARS = 3;

/**
 * Stars shown under an island's name: a third of the main quests per star, and the third star only
 * once the island itself is completed. A locked island, or one with no main quests, has none.
 */
export function islandStars(
  progress: { done: number; total: number },
  chapterStatus: "LOCKED" | "UNLOCKED" | "IN_PROGRESS" | "COMPLETED",
): number {
  if (chapterStatus === "LOCKED") return 0;
  if (chapterStatus === "COMPLETED") return MAX_STARS;
  if (progress.total === 0) return 0;
  return Math.min(MAX_STARS - 1, Math.floor((progress.done / progress.total) * MAX_STARS));
}

export type LocationMarkerState = "none" | "current" | "side" | "completed" | "locked";

interface LocationQuest {
  key: string;
  kind: "MAIN" | "SIDE";
  status: string;
  objectives: Array<{ type: string; puzzleKey: string | null }>;
}

/**
 * What a place on an island shows: the state of the quest it belongs to (directly, or through the
 * puzzle it hosts). Places with no quest (people, the harbour, scenery) have no state.
 */
export function locationMarkerState(
  location: { questKey?: string | undefined; puzzleKey?: string | undefined },
  quests: LocationQuest[],
): LocationMarkerState {
  const quest = location.questKey
    ? quests.find((q) => q.key === location.questKey)
    : location.puzzleKey
      ? quests.find((q) =>
          q.objectives.some(
            (o) => o.type === "COMPLETE_PUZZLE" && o.puzzleKey === location.puzzleKey,
          ),
        )
      : undefined;
  if (!quest) return "none";
  if (quest.status === "COMPLETED" || quest.status === "CLAIMED") return "completed";
  if (quest.status === "LOCKED") return "locked";
  return quest.kind === "SIDE" ? "side" : "current";
}
