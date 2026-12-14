import type { Metadata } from "next";

import { RevealExplorer } from "@/components/RevealExplorer";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Side by side | Elder care app" };

export default function RevealPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-16">
      <SiteHeader />
      <RevealExplorer />
    </main>
  );
}
