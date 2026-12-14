"use client";

import { useMemo } from "react";

import type { FamilyInput } from "@/lib/rules/types";

import { sampleFamilies, sampleSibling } from "./families";
import { updatePreview, usePreview } from "./store";

export const MINE = "mine";

/** PREVIEW ONLY: which family the side-by-side and plan screens show, shared between the two. */
export function usePreviewFamily() {
  const preview = usePreview();
  const choice = preview.family ?? (preview.submitted ? MINE : "S2");
  const usingMine = choice === MINE && preview.submitted;

  const family: FamilyInput = useMemo(() => {
    if (usingMine) {
      const setup = Object.fromEntries(Object.entries(preview.answers).filter(([id]) => id.startsWith("SU")));
      return {
        setup,
        people: [{ name: "You", role: "Lead caregiver", sees: preview.answers.SU1, answers: preview.answers }, sampleSibling],
      };
    }
    return sampleFamilies.find((sample) => sample.id === choice) ?? sampleFamilies[0];
  }, [choice, usingMine, preview.answers]);

  const options = [
    ...(preview.submitted ? [{ id: MINE, title: "Your answers and a sample sibling" }] : []),
    ...sampleFamilies.map((sample) => ({ id: sample.id, title: sample.title })),
  ];
  const id = usingMine ? MINE : (sampleFamilies.find((sample) => sample.id === choice)?.id ?? sampleFamilies[0].id);

  return { id, family, options, choose: (next: string) => updatePreview({ family: next }), preview };
}
