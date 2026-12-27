"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { toast } from "sonner";

import { CelebrationStage } from "@/components/shared/celebration-stage";
import { ItemArt } from "@/components/shared/item-art";
import type { AssetEntry } from "@/game/schemas";
import type { ActionResult } from "@/lib/errors";

import { claimChapterRewardAction } from "../actions";
import { sceneStore } from "../scene-store";
import { playFeedbackSound } from "../sound";

export interface RewardChestItem {
  key: string;
  name: string;
  quantity: number;
  asset: AssetEntry | null;
}

/**
 * Chapter reward moment: a closed chest the child taps to open. The reward itself is granted by the
 * server action (idempotent per chapter); this component only presents it, so nothing here can
 * change what the child receives. It stays mounted after the claim so the opened chest and the
 * reward list remain visible until the child leaves the page.
 */
export function RewardChest({
  chapterId,
  claimed,
  chapterTitle,
  coins,
  xp,
  items,
  closedChest,
  openChest,
  helper,
  finale = false,
  stageClassName,
  raysClassName,
}: {
  chapterId: string;
  claimed: boolean;
  chapterTitle: string;
  coins: number;
  xp: number;
  items: RewardChestItem[];
  closedChest: AssetEntry | null;
  openChest: AssetEntry | null;
  /** Optional helper art (for example the captain) shown beside the chest. */
  helper?: AssetEntry | null;
  /** The last chapter: opening its chest plays the fanfare instead of the coin sound. */
  finale?: boolean;
  stageClassName?: string;
  raysClassName?: string;
}) {
  const [opened, setOpened] = useState(false);
  const [state, formAction, pending] = useActionState<ActionResult<unknown> | null, FormData>(
    async (_prev, formData) => {
      const result = await claimChapterRewardAction(null, formData);
      if (result.ok) {
        setOpened(true);
        playFeedbackSound(finale ? "fanfare" : "claim", sceneStore.getState().soundOn);
        toast.success("Treasure claimed!");
      } else {
        toast.error(result.error.message);
      }
      return result;
    },
    null,
  );

  // Already claimed on an earlier visit: the page shows a one-line note instead.
  if (claimed && !opened) return null;

  const chest = opened ? openChest : closedChest;
  return (
    <CelebrationStage className={stageClassName} raysClassName={raysClassName} confetti={opened}>
      <section
        className="flex flex-col items-center gap-3 p-6 text-center"
        aria-labelledby={`chest-${chapterId}`}
        data-testid="reward-chest"
        data-opened={opened ? "true" : "false"}
      >
        <h2 id={`chest-${chapterId}`} className="text-xl font-black">
          {opened ? "Treasure found!" : "Chapter complete! 🏴‍☠️"}
        </h2>
        <p className="text-sm text-muted-foreground">{chapterTitle}</p>
        <div className="flex items-end justify-center gap-2">
          {helper ? (
            <Image
              src={helper.path}
              alt={helper.alt}
              width={helper.width}
              height={helper.height}
              className="hidden h-32 w-auto sm:block"
            />
          ) : null}
          {chest ? (
            <Image
              key={opened ? "open" : "closed"}
              src={chest.path}
              alt={
                opened ? "An open treasure chest full of gold and gems" : "A closed treasure chest"
              }
              width={chest.width}
              height={chest.height}
              className={
                opened
                  ? "cq-pop size-48 object-contain sm:size-56"
                  : "size-48 object-contain sm:size-56"
              }
              priority
            />
          ) : (
            <span aria-hidden className="text-8xl">
              {opened ? "🎁" : "🧰"}
            </span>
          )}
        </div>

        <ul
          className="flex flex-wrap items-center justify-center gap-2 text-sm font-bold"
          aria-label="Chapter reward"
        >
          <li className="rounded-full bg-background/80 px-3 py-1">🪙 {coins}</li>
          <li className="rounded-full bg-background/80 px-3 py-1">✨ {xp} XP</li>
          {items.map((item) => (
            <li
              key={item.key}
              className="flex items-center gap-1 rounded-full bg-background/80 py-1 pr-3 pl-1"
            >
              <ItemArt
                asset={item.asset}
                itemType="COLLECTIBLE"
                className="size-8 rounded-full text-base"
              />
              {item.quantity}× {item.name}
            </li>
          ))}
        </ul>

        {opened ? null : (
          <form action={formAction}>
            <input type="hidden" name="chapterId" value={chapterId} />
            <button
              type="submit"
              disabled={pending}
              data-testid="claim-reward"
              className="h-14 min-w-48 rounded-2xl bg-brand px-8 text-lg font-black text-brand-foreground shadow-md focus-visible:ring-4 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-60"
            >
              {pending ? "Opening…" : "Open the chest"}
            </button>
          </form>
        )}
        <p className="sr-only" role="status" aria-live="polite">
          {opened ? "Chest opened. Treasure added to your treasure chest." : ""}
        </p>
        {state && !state.ok ? (
          <p className="text-sm text-danger" role="alert">
            {state.error.message}
          </p>
        ) : null}
      </section>
    </CelebrationStage>
  );
}
