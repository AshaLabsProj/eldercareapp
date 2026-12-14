"use client";

import { useMemo, useState } from "react";

import { content, say } from "@/lib/content";
import { sampleFamilies, sampleSibling } from "@/lib/preview/families";
import { usePreview } from "@/lib/preview/store";
import { buildReveal } from "@/lib/reveal/build";
import type { FamilyInput } from "@/lib/rules/types";

import { RevealScreen } from "./RevealScreen";

const MINE = "mine";

/** PREVIEW ONLY: lets you look at the side-by-side view for a sample family, or for your own preview answers. */
export function RevealExplorer() {
  const preview = usePreview();
  const [picked, setPicked] = useState<string | null>(null);
  const choice = picked ?? (preview.submitted ? MINE : "S2");

  const family: FamilyInput = useMemo(() => {
    if (choice === MINE && preview.submitted) {
      const setup = Object.fromEntries(Object.entries(preview.answers).filter(([id]) => id.startsWith("SU")));
      return {
        setup,
        people: [{ name: "You", role: "Lead caregiver", sees: preview.answers.SU1, answers: preview.answers }, sampleSibling],
      };
    }
    return sampleFamilies.find((sample) => sample.id === choice) ?? sampleFamilies[0];
  }, [choice, preview.answers, preview.submitted]);

  const view = useMemo(() => buildReveal(family, content), [family]);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2 rounded-2xl border border-line p-4">
        <label htmlFor="family" className="text-sm font-semibold">
          Sample family
        </label>
        <select
          id="family"
          value={choice}
          onChange={(event) => setPicked(event.target.value)}
          className="w-full rounded-xl border border-line bg-paper px-3 py-3 text-base"
        >
          {preview.submitted && <option value={MINE}>Your answers and a sample sibling</option>}
          {sampleFamilies.map((sample) => (
            <option key={sample.id} value={sample.id}>
              {sample.title}
            </option>
          ))}
        </select>
        <p className="text-sm text-ink-soft">{say("sample.notice")}</p>
      </div>
      <RevealScreen view={view} />
    </div>
  );
}
