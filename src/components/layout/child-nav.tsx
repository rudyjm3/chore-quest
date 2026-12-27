"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import type { AssetEntry } from "@/game/schemas";
import { cn } from "@/lib/utils";

import { activeChildLink, CHILD_LINKS, type ChildLink } from "./child-links";

const itemClass =
  "flex min-h-14 flex-col items-center justify-center rounded-2xl text-xs font-bold transition-colors lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-full lg:border-2 lg:px-2 lg:py-1 lg:text-base";

const PRIMARY = CHILD_LINKS.filter((l) => l.primary);
const MORE = CHILD_LINKS.filter((l) => !l.primary);

function LinkIcon({ link, art }: { link: ChildLink; art: AssetEntry | null | undefined }) {
  return art ? (
    <Image
      src={art.path}
      alt=""
      width={40}
      height={40}
      className="size-7 object-contain lg:size-9"
      aria-hidden
    />
  ) : (
    <span className="text-xl" aria-hidden>
      {link.icon}
    </span>
  );
}

/**
 * Child navigation: a bottom bar with a "More" menu on small screens, and the same links as a
 * left-hand menu on large screens (where every link is listed and "More" is not needed).
 * `icons` maps a link key to the theme's menu icon; a missing icon falls back to the emoji.
 */
export function ChildNav({ icons }: { icons: Record<string, AssetEntry | null> }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const active = activeChildLink(pathname);
  const isActive = (link: ChildLink) => active?.key === link.key;
  const moreActive = MORE.some((l) => isActive(l));
  const stateClass = (on: boolean) =>
    on
      ? "bg-pirate-gold text-pirate-ink lg:border-white/70 lg:shadow-md"
      : "text-pirate-ink/70 hover:bg-pirate-parchment lg:border-pirate-gold/40 lg:bg-pirate-wood-dark lg:text-white lg:hover:bg-pirate-wood";
  const renderLink = (link: ChildLink, onClick?: () => void) => (
    <Link
      href={link.href}
      aria-current={isActive(link) ? "page" : undefined}
      onClick={onClick}
      className={cn(itemClass, stateClass(isActive(link)))}
    >
      <LinkIcon link={link} art={icons[link.key]} />
      {link.label}
    </Link>
  );
  return (
    <nav aria-label="Child navigation" data-testid="child-nav">
      <ul className="flex justify-around gap-1 lg:flex-col lg:justify-start lg:gap-2">
        {PRIMARY.map((link) => (
          <li key={link.key} className="flex-1 lg:flex-none">
            {renderLink(link)}
          </li>
        ))}
        {/* Large screens list the rest directly; small screens keep them behind "More". */}
        {MORE.map((link) => (
          <li key={link.key} className="hidden lg:block">
            {renderLink(link)}
          </li>
        ))}
        <li className="relative flex-1 lg:hidden">
          <button
            type="button"
            aria-expanded={moreOpen}
            aria-controls="child-more-menu"
            onClick={() => setMoreOpen((open) => !open)}
            className={cn(itemClass, "w-full", stateClass(moreActive))}
          >
            <span className="text-xl" aria-hidden>
              ⋯
            </span>
            More
          </button>
          {moreOpen ? (
            <ul
              id="child-more-menu"
              className="absolute right-0 bottom-full z-20 mb-2 w-52 space-y-1 rounded-2xl border-2 border-pirate-wood/40 bg-pirate-parchment p-2 shadow-lg"
            >
              {MORE.map((link) => (
                <li key={link.key}>
                  <Link
                    href={link.href}
                    aria-current={isActive(link) ? "page" : undefined}
                    onClick={() => setMoreOpen(false)}
                    className={cn(
                      "flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold",
                      isActive(link) ? "bg-pirate-gold text-pirate-ink" : "hover:bg-white/60",
                    )}
                  >
                    <LinkIcon link={link} art={icons[link.key]} />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      </ul>
    </nav>
  );
}
