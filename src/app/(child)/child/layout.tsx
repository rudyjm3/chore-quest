import { redirect } from "next/navigation";

import { ChildShell } from "@/components/layout/child-shell";
import { Button } from "@/components/ui/button";
import { childSignOutAction } from "@/features/adventures/actions";
import { SoundBank } from "@/features/adventures/components/sound-bank";
import { ART_FRAMES } from "@/features/adventures/art-frames";
import { getAsset, getSoundSources, getThemeBranding } from "@/game/themes";
import { CHILD_LINKS } from "@/components/layout/child-links";
import { BrandLockup } from "@/components/shared/brand-lockup";
import { prisma } from "@/lib/db/prisma";
import { getChildContext } from "@/server/policies/context";
import { countUnread } from "@/server/services/notification.service";
import { getWallets } from "@/server/services/reward.service";

/** Child area gate: a valid child session is required on every request. */
export default async function ChildLayout({ children }: LayoutProps<"/child">) {
  const ctx = await getChildContext();
  if (!ctx) redirect("/child/sign-in");
  const [wallets, unreadCount] = await Promise.all([
    getWallets(prisma, ctx.childId),
    countUnread(prisma, ctx),
  ]);
  // The only theme today is the pirate one; the child area will read the active quest pack here.
  const themeKey = "pirate";
  const branding = getThemeBranding(themeKey);
  const productName = "Chore Quests";
  const packName = branding?.packName ?? "";
  const menuIcons = Object.fromEntries(
    CHILD_LINKS.map((l) => [l.key, getAsset(themeKey, `ui.menu.${l.key}`)]),
  );
  return (
    <ChildShell
      productName={productName}
      packName={packName}
      menuIcons={menuIcons}
      brand={
        <BrandLockup
          productName={productName}
          packName={packName}
          logo={branding?.logo ?? null}
          panel={ART_FRAMES.pirate.logo.panel}
          textClassName={ART_FRAMES.pirate.logo.text}
        />
      }
      childName={ctx.childName}
      wallets={wallets}
      unreadCount={unreadCount}
      signOut={
        <form action={childSignOutAction}>
          <Button
            type="submit"
            size="sm"
            variant="ghost"
            className="text-white hover:bg-white/10 hover:text-white"
          >
            Log out
          </Button>
        </form>
      }
    >
      {/* Sound files come from the theme manifest; the only theme today is the pirate one. */}
      <SoundBank sources={getSoundSources("pirate")} />
      {children}
    </ChildShell>
  );
}
