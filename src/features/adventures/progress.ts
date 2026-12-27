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
