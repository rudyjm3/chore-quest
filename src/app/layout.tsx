import type { Metadata, Viewport } from "next";
import { connection } from "next/server";

import { CspNonceBridge } from "@/components/shared/csp-nonce-bridge";
import { Toaster } from "@/components/ui/sonner";
import { getServerEnv } from "@/lib/env";

import "./globals.css";

// Resolved per request so the share image (src/app/opengraph-image.png) gets an absolute URL
// from the validated NEXT_PUBLIC_APP_URL instead of a build-time guess.
export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(getServerEnv().NEXT_PUBLIC_APP_URL),
    title: { default: "Chore Quest", template: "%s · Chore Quest" },
    description: "Turn everyday chores into adventures.",
    applicationName: "Chore Quest",
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2f5d8a",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Render every route at request time: Next.js can only nonce scripts for the per-request CSP set
  // in src/proxy.ts when the HTML is generated for that request (no static prerendering).
  await connection();
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        {children}
        <Toaster position="top-center" richColors />
        <CspNonceBridge />
      </body>
    </html>
  );
}
