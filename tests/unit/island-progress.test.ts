import { describe, expect, it } from "vitest";

import { activeChildLink } from "@/components/layout/child-links";
import { islandProgress, islandStars } from "@/features/adventures/progress";

const main = (status: string) => ({ kind: "MAIN" as const, status });

describe("islandProgress", () => {
  it("counts finished main quests and ignores side quests", () => {
    const quests = [
      main("CLAIMED"),
      main("COMPLETED"),
      main("ACTIVE"),
      main("LOCKED"),
      { kind: "SIDE" as const, status: "COMPLETED" },
    ];
    expect(islandProgress(quests)).toEqual({ done: 2, total: 4 });
  });

  it("is 0 / 0 for an island with no main quests", () => {
    expect(islandProgress([])).toEqual({ done: 0, total: 0 });
  });
});

describe("islandStars", () => {
  it("gives a third of the stars per third of the main quests", () => {
    expect(islandStars({ done: 0, total: 3 }, "UNLOCKED")).toBe(0);
    expect(islandStars({ done: 1, total: 3 }, "IN_PROGRESS")).toBe(1);
    expect(islandStars({ done: 2, total: 3 }, "IN_PROGRESS")).toBe(2);
  });

  it("never gives the third star before the island is completed", () => {
    expect(islandStars({ done: 3, total: 3 }, "IN_PROGRESS")).toBe(2);
    expect(islandStars({ done: 3, total: 3 }, "COMPLETED")).toBe(3);
  });

  it("gives locked islands and empty islands no stars", () => {
    expect(islandStars({ done: 2, total: 3 }, "LOCKED")).toBe(0);
    expect(islandStars({ done: 0, total: 0 }, "UNLOCKED")).toBe(0);
  });
});

describe("activeChildLink", () => {
  it("picks the most specific link for a path", () => {
    expect(activeChildLink("/child")?.key).toBe("quests");
    expect(activeChildLink("/child/adventure/parrot-island")?.key).toBe("map");
    expect(activeChildLink("/child/port/dock")?.key).toBe("home-port");
    expect(activeChildLink("/child/port/crew-camp")?.key).toBe("crew");
    expect(activeChildLink("/child/notifications")).toBeUndefined();
  });
});
