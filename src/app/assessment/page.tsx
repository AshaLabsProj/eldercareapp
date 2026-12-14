import type { Metadata } from "next";

import { AssessmentFlow } from "@/components/AssessmentFlow";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "The questions | Elder care app" };

export default function AssessmentPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5">
      <SiteHeader />
      <AssessmentFlow />
    </main>
  );
}
