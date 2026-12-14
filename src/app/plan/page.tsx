import type { Metadata } from "next";

import { PlanExplorer } from "@/components/PlanExplorer";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "The plan | Elder care app" };

export default function PlanPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-16">
      <SiteHeader />
      <PlanExplorer />
    </main>
  );
}
