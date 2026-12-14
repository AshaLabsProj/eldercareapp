import type { Metadata } from "next";

import { SummaryExplorer } from "@/components/MoreExplorers";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Summary for a visit | Elder care app" };

export default function SummaryPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-16 print:max-w-none print:px-0 print:pb-0">
      <SiteHeader />
      <SummaryExplorer />
    </main>
  );
}
