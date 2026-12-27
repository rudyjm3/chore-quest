import Image from "next/image";
import Link from "next/link";

import { ItemArt } from "@/components/shared/item-art";
import { NamePlate } from "@/components/shared/name-plate";
import { ThemeArt } from "@/components/shared/theme-art";
import { RarityBadge } from "@/components/shared/rarity-badge";
import { SpriteStrip } from "@/components/shared/sprite-strip";
import { Button } from "@/components/ui/button";
import { ART_FRAMES } from "@/features/adventures/art-frames";
import { getAsset, getItemAsset } from "@/game/themes";
import { prisma } from "@/lib/db/prisma";
import { requireChildContext } from "@/server/policies/context";
import { getAdventureState } from "@/server/services/adventure.service";
import { getCrewCamp } from "@/server/services/crew-camp.service";
import { listShopItems } from "@/server/services/inventory.service";

export const metadata = { title: "Dock" };
export const dynamic = "force-dynamic";

const THEME_KEY = "pirate";

export default async function DockPage() {
  const ctx = await requireChildContext();
  const [camp, state, shop] = await Promise.all([
    getCrewCamp(prisma, ctx, "pirate"),
    getAdventureState(prisma, ctx, "pirate"),
    listShopItems(prisma, ctx),
  ]);
  const shipKey = camp.ship?.key ?? null;
  const shipName = shipKey ? (state.itemNames[shipKey] ?? "Ship") : null;
  const ship = getItemAsset(THEME_KEY, camp.ship?.iconKey);
  const backdrop = getAsset(THEME_KEY, "location.dock");
  const sailing = getItemAsset(THEME_KEY, `${camp.ship?.iconKey ?? ""}.sailing`);
  // The next ship up: the cheapest one the child does not own yet.
  const nextShip = shop.listings.filter((l) => l.type === "SHIP" && l.owned === 0)[0] ?? null;

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" size="sm" className="min-h-11">
        <Link href="/child/port">← Home Port</Link>
      </Button>
      <h1 className="text-2xl font-black">Dock</h1>
      {/* One scene: the dock illustration is the stage; the child, ship, Pip and nameplate sit in it. */}
      <section
        className="relative mx-auto aspect-880/588 w-full max-w-3xl overflow-hidden rounded-3xl border-4 border-pirate-wood bg-pirate-sea"
        aria-label="Your ship at the dock"
        data-testid="dock-ship"
      >
        {backdrop ? (
          <Image
            src={backdrop.path}
            alt=""
            fill
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
            aria-hidden
          />
        ) : null}
        {camp.started && ship ? (
          <>
            <div className="absolute top-[3%] left-[3%] w-[44%]">
              <NamePlate
                asset={getAsset(THEME_KEY, "ui.nameplate")}
                panel={ART_FRAMES.pirate.namePlate.panel}
                textClassName={ART_FRAMES.pirate.namePlate.text}
              >
                {ctx.childName}&apos;s {shipName}
              </NamePlate>
            </div>
            {/* The ship floats on open water and sways at its mooring. */}
            <span className="animate-sway absolute top-[30%] left-[43%] block aspect-4/3 w-[52%] origin-bottom">
              {sailing?.animation?.kind === "sprite" ? (
                <SpriteStrip asset={sailing} className="size-full" />
              ) : (
                <Image
                  src={ship.path}
                  alt=""
                  width={ship.width}
                  height={ship.height}
                  className="size-full object-contain"
                />
              )}
            </span>
            <span className="sr-only">{ship.alt}</span>
            {/* The child stands on the planks, facing the ship. */}
            <ThemeArt
              asset={getItemAsset(THEME_KEY, "character.child-avatar-side")}
              className="absolute bottom-[3%] left-[14%] h-[46%] w-auto"
            />
            <span className="animate-sway absolute top-[6%] right-[6%] block w-[17%] origin-center">
              <ThemeArt
                asset={getItemAsset(THEME_KEY, "character.pip.flying")}
                className="size-full"
              />
            </span>
          </>
        ) : null}
      </section>

      {!camp.started || !ship ? (
        <p className="rounded-2xl border-2 border-dashed border-pirate-wood/40 p-6 text-center">
          No ship is tied up here yet.{" "}
          <Link href="/child/adventure" className="font-bold underline">
            Start your adventure
          </Link>
        </p>
      ) : (
        <section className="space-y-3" aria-label="Ship actions">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button asChild size="lg" className="h-14 rounded-2xl px-8 text-lg font-black">
              <Link href="/child/adventure" data-testid="set-sail">
                ⚓ Set sail
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-14 rounded-2xl px-6">
              <Link href="/child/port/crew-camp">Dress the ship</Link>
            </Button>
          </div>
        </section>
      )}

      {camp.started ? (
        <section
          className="space-y-2 rounded-3xl border-4 border-pirate-wood bg-pirate-parchment p-4"
          aria-labelledby="next-ship"
          data-testid="dock-next-ship"
        >
          <h2 id="next-ship" className="text-lg font-black">
            {nextShip ? "Your next ship" : "The finest ship afloat"}
          </h2>
          {nextShip ? (
            <div className="flex gap-3">
              <ItemArt
                className="border-pirate-wood/30 bg-pirate-parchment"
                asset={getItemAsset(nextShip.themeKey, nextShip.iconKey)}
                itemType={nextShip.type}
              />
              <div className="min-w-0 space-y-1">
                <p className="font-bold">
                  {nextShip.name} <RarityBadge rarity={nextShip.rarity} />
                </p>
                <p className="text-sm">🪙 {nextShip.costCoins}</p>
                <p className="text-sm text-muted-foreground">
                  {nextShip.availability.status === "available"
                    ? "You can buy it now!"
                    : "reason" in nextShip.availability
                      ? nextShip.availability.reason
                      : ""}
                </p>
                <Button asChild variant="link" className="h-auto p-0">
                  <Link href="/child/supplies">Visit the supply shop</Link>
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-sm">You command every ship in the harbour. Fair winds, Captain!</p>
          )}
        </section>
      ) : null}
    </div>
  );
}
