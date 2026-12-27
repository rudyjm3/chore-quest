/**
 * The child area's destinations, shared by the bottom bar (small screens) and the side menu (large
 * screens). `key` selects the theme's menu icon (`ui.menu.<key>`); `icon` is the emoji fallback.
 * `primary` links sit on the bottom bar, the rest live behind "More" there.
 */
export const CHILD_LINKS = [
  { key: "quests", href: "/child", label: "Quests", icon: "☀️", primary: true },
  { key: "goals", href: "/child/goals", label: "Goals", icon: "🎯", primary: true },
  { key: "map", href: "/child/adventure", label: "Map", icon: "🗺️", primary: true },
  { key: "ship", href: "/child/supplies", label: "Ship", icon: "⚓", primary: true },
  { key: "home-port", href: "/child/port", label: "Home Port", icon: "🏝️", primary: false },
  { key: "crew", href: "/child/port/crew-camp", label: "Crew", icon: "🧑‍🤝‍🧑", primary: false },
  { key: "inventory", href: "/child/inventory", label: "Inventory", icon: "🧰", primary: false },
  { key: "rewards", href: "/child/rewards", label: "Rewards", icon: "🎁", primary: false },
  { key: "badges", href: "/child/achievements", label: "Badges", icon: "🏅", primary: false },
  { key: "history", href: "/child/history", label: "History", icon: "📜", primary: false },
] as const;

export type ChildLink = (typeof CHILD_LINKS)[number];

/** Which link a path belongs to: the longest matching href, so /child/port/crew-camp is "Crew", not "Home Port". */
export function activeChildLink(pathname: string): ChildLink | undefined {
  return [...CHILD_LINKS]
    .filter((l) => (l.href === "/child" ? pathname === l.href : pathname.startsWith(l.href)))
    .sort((a, b) => b.href.length - a.href.length)[0];
}
