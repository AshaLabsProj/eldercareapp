import type { Metadata } from "next";

import { HelpExplorer } from "@/components/MoreExplorers";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "People who can help | Elder care app" };

export default function HelpPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-16">
      <SiteHeader />
      <HelpExplorer />
    </main>
  );
}
