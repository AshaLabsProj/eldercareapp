import type { Metadata } from "next";

import { DocumentsExplorer } from "@/components/MoreExplorers";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Where the papers are | Elder care app" };

export default function DocumentsPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-16">
      <SiteHeader />
      <DocumentsExplorer />
    </main>
  );
}
