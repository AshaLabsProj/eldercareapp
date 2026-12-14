import Link from "next/link";

import { SiteHeader } from "@/components/SiteHeader";
import { Voices } from "@/components/Voices";
import { content, say } from "@/lib/content";
import { sampleFamilies } from "@/lib/preview/families";
import { buildReveal } from "@/lib/reveal/build";

// The home page shows the idea with two real rows from a sample family:
// one where two siblings see things differently, and one where they agree.
export default function Home() {
  const sample = buildReveal(sampleFamilies.find((family) => family.id === "S2")!, content);
  const differs = sample.sections.find((section) => section.label.key === "Talk about it")?.rows[0];
  const agrees = sample.sections.find((section) => section.label.key === "Aligned")?.rows[0];

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-10">
      <SiteHeader />
      <div className="flex flex-1 flex-col gap-8 pt-4">
        <div className="flex flex-col gap-4">
          <h1 className="text-4xl leading-[1.1] font-bold tracking-tight">{say("home.headline")}</h1>
          <p className="text-lg leading-relaxed text-ink-soft">{say("home.intro")}</p>
        </div>

        <div className="flex flex-col gap-3" aria-label="An example from a sample family">
          {[differs, agrees].map(
            (row) =>
              row && (
                <div key={row.question.id} className="flex flex-col gap-3 rounded-2xl bg-paper p-4">
                  <p className="leading-snug font-medium">{row.question.question}</p>
                  <Voices answers={row.answers} same={row.same} />
                </div>
              ),
          )}
        </div>

        <div className="mt-auto flex flex-col gap-3">
          <Link
            href="/assessment"
            className="rounded-2xl bg-marigold px-5 py-4 text-center text-lg font-bold active:translate-y-px"
          >
            Answer the questions
          </Link>
          <Link
            href="/reveal"
            className="rounded-2xl border-2 border-ink px-5 py-4 text-center text-lg font-bold active:translate-y-px"
          >
            See a sample family
          </Link>
          <p className="pt-1 text-sm text-ink-soft">{say("preview.notice")}</p>
        </div>
      </div>
    </main>
  );
}
