import type { Metadata, Viewport } from "next";
import { connection } from "next/server";

import { CspNonceBridge } from "@/components/shared/csp-nonce-bridge";
import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Chore Quests", template: "%s · Chore Quests" },
  description: "Turn everyday chores into adventures.",
  applicationName: "Chore Quests",
};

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
