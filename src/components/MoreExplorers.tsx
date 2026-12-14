"use client";

import { useMemo, useState, useSyncExternalStore } from "react";

import { content, say } from "@/lib/content";
import { buildDocuments } from "@/lib/documents/build";
import { buildHelp } from "@/lib/help/build";
import { updateDocumentPreview } from "@/lib/preview/store";
import { usePreviewFamily } from "@/lib/preview/useFamily";
import { buildSummary } from "@/lib/summary/build";
import type { Audience } from "@/lib/summary/build";

import { DocumentsScreen } from "./DocumentsScreen";
import { FamilyPicker } from "./FamilyPicker";
import { HelpScreen } from "./HelpScreen";
import { SummaryScreen } from "./SummaryScreen";

// PREVIEW ONLY: each explorer puts a sample-family picker above one of the Milestone 4 screens.

const waiting = <div className="min-h-[60dvh]" aria-busy="true" />;

const neverChanges = () => () => {};
const todayInWords = () => new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
/** Today's date, read in the browser only. The server cannot know the reader's "today". */
const useToday = () => useSyncExternalStore(neverChanges, todayInWords, () => "");

export function DocumentsExplorer() {
  const { id, options, choose, preview } = usePreviewFamily();
  const notes = useMemo(() => preview.documents[id] ?? {}, [preview.documents, id]);
  const view = useMemo(() => buildDocuments(content, notes), [notes]);
  if (!preview.ready) return waiting;
  return (
    <div className="flex flex-col gap-8">
      <FamilyPicker id={id} options={options} onChoose={choose} />
      <DocumentsScreen view={view} familyId={id} onChange={(document, change) => updateDocumentPreview(id, document, change)} />
    </div>
  );
}

export function SummaryExplorer() {
  const { id, family, options, choose, preview } = usePreviewFamily();
  const [audience, setAudience] = useState<Audience>("doctor");
  const date = useToday();
  const summary = useMemo(() => buildSummary(family, content, audience), [family, audience]);
  if (!preview.ready) return waiting;

  const audiences: { key: Audience; label: string }[] = [
    { key: "doctor", label: say("summary.audience.doctor") },
    { key: "care_manager", label: say("summary.audience.care_manager") },
  ];
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-6 print:hidden">
        <FamilyPicker id={id} options={options} onChoose={choose} />
        <div role="radiogroup" aria-label="Who the summary is for" className="grid grid-cols-2 gap-2">
          {audiences.map((option) => (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={audience === option.key}
              onClick={() => setAudience(option.key)}
              className={`rounded-2xl border-2 px-4 py-3 font-semibold active:translate-y-px ${
                audience === option.key ? "border-ink bg-ink text-paper" : "border-line bg-paper"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <SummaryScreen summary={summary} date={date} />
      {/* The shareable preview runs inside a frame that cannot print, so the button is left out there. */}
      {process.env.NEXT_PUBLIC_SHARED_PREVIEW !== "1" && (
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-2xl bg-marigold px-5 py-4 text-lg font-bold active:translate-y-px print:hidden"
        >
          Print or save as PDF
        </button>
      )}
    </div>
  );
}

export function HelpExplorer() {
  const { id, family, options, choose, preview } = usePreviewFamily();
  const view = useMemo(() => buildHelp(family, content), [family]);
  if (!preview.ready) return waiting;
  return (
    <div className="flex flex-col gap-8">
      <FamilyPicker id={id} options={options} onChoose={choose} />
      <HelpScreen view={view} />
    </div>
  );
}
