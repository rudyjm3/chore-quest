import Link from "next/link";
import type { ReactNode } from "react";

import type { AssetEntry } from "@/game/schemas";
import { ResourceCounter } from "@/components/shared/resource-counter";

import { ChildNav } from "./child-nav";

export function ChildShell({
  children,
  childName,
  wallets,
  signOut,
  unreadCount = 0,
  productName,
  packName,
  brand,
  menuIcons,
}: {
  children: ReactNode;
  childName: string;
  wallets: { POINTS: number; COINS: number; XP: number };
  signOut: ReactNode;
  unreadCount?: number;
  /** The product name and the loaded quest pack's name (shown under the logo). */
  productName: string;
  packName: string;
  /** The logo sign (from the theme); shown in the side menu on large screens. */
  brand: ReactNode;
  /** Theme menu icons by link key. */
  menuIcons: Record<string, AssetEntry | null>;
}) {
  return (
    <div
      className="theme-child flex min-h-full flex-1 flex-col bg-background text-foreground lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]"
      data-testid="child-shell"
    >
      <aside className="fixed inset-x-0 bottom-0 z-10 border-t-4 border-pirate-wood bg-pirate-sand/95 px-3 py-2 backdrop-blur lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-t-0 lg:border-r-4 lg:bg-pirate-wood lg:px-3 lg:py-4">
        <div className="mx-auto max-w-4xl lg:max-w-none">
          <div className="mb-4 hidden lg:block">{brand}</div>
          <ChildNav icons={menuIcons} />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b-4 border-pirate-wood bg-pirate-wood-dark px-4 py-3 text-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-widest text-pirate-gold uppercase">
                {productName} · {packName}
              </p>
              <p className="text-lg font-bold" data-testid="child-name">
                Ahoy, {childName}!
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-1.5">
              <ResourceCounter
                icon="⭐"
                label="Points"
                value={wallets.POINTS}
                className="border-pirate-gold/60 bg-pirate-ink/40 text-white"
              />
              <ResourceCounter
                icon="🪙"
                label="Coins"
                value={wallets.COINS}
                className="border-pirate-gold/60 bg-pirate-ink/40 text-white"
              />
              <ResourceCounter
                icon="✨"
                label="XP"
                value={wallets.XP}
                className="border-pirate-gold/60 bg-pirate-ink/40 text-white"
              />
              <Link
                href="/child/notifications"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-pirate-gold/60 bg-pirate-ink/40 px-3 text-sm font-bold"
                data-testid="child-bell"
              >
                <span aria-hidden>🔔</span>
                <span className="sr-only">News</span>
                {unreadCount > 0 ? (
                  <span className="ml-1" data-testid="child-unread">
                    {unreadCount > 99 ? "99+" : unreadCount}
                    <span className="sr-only"> unread</span>
                  </span>
                ) : null}
              </Link>
              {signOut}
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 pb-28 lg:pb-8">{children}</main>
      </div>
    </div>
  );
}
