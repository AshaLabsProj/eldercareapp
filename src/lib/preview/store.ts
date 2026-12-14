"use client";

import { useMemo, useSyncExternalStore } from "react";

import type { Answers } from "@/lib/assessment/flow";
import type { DocumentNote, DocumentNotes } from "@/lib/documents/build";
import type { PlanChoices } from "@/lib/plan/build";

// PREVIEW ONLY. Everything here is kept in this browser tab and nowhere else. Nothing is sent to a server.
// This is replaced by real storage when the database is built.

const KEY = "eldercare.preview.v2";
const listeners = new Set<() => void>();

export interface PlanPreview extends PlanChoices {
  /** The answer to the confidence question, 0 to 10 (rule R38). */
  confidence?: number;
}

export interface PreviewState {
  answers: Answers;
  submitted: boolean;
  /** Which sample family the side-by-side and plan screens are showing. */
  family: string | null;
  /** What has been ticked off and chosen on each family's plan. */
  plans: Record<string, PlanPreview>;
  /** Where each family's documents are kept. Places only, never contents. */
  documents: Record<string, DocumentNotes>;
}

const EMPTY: PreviewState = { answers: {}, submitted: false, family: null, plans: {}, documents: {} };

let memory: string | null = null;

function read(): string | null {
  try {
    return window.sessionStorage.getItem(KEY);
  } catch {
    return null; // storage can be blocked; the preview then simply forgets on reload
  }
}

function parse(raw: string | null): PreviewState {
  if (!raw) return EMPTY;
  try {
    return { ...EMPTY, ...(JSON.parse(raw) as Partial<PreviewState>) };
  } catch {
    return EMPTY;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Changes part of the preview state, keeping the rest. */
export function updatePreview(change: Partial<PreviewState>) {
  memory = JSON.stringify({ ...parse(read() ?? memory), ...change });
  try {
    window.sessionStorage.setItem(KEY, memory);
  } catch {
    // keep it in memory only
  }
  listeners.forEach((listener) => listener());
}

/** Changes one family's plan choices, keeping the rest. */
export function updatePlanPreview(familyId: string, change: Partial<PlanPreview>) {
  const plans = parse(read() ?? memory).plans;
  updatePreview({ plans: { ...plans, [familyId]: { ...plans[familyId], ...change } } });
}

/** Changes what is noted about one of a family's documents, keeping the rest. */
export function updateDocumentPreview(familyId: string, document: string, change: DocumentNote) {
  const documents = parse(read() ?? memory).documents;
  const mine = documents[familyId] ?? {};
  updatePreview({ documents: { ...documents, [familyId]: { ...mine, [document]: { ...mine[document], ...change } } } });
}

/** Forgets the preview answers, keeping which sample family is on show. */
export function clearPreviewAnswers() {
  updatePreview({ answers: {}, submitted: false });
}

/** The preview state in this tab. `ready` is false until the browser has been asked. */
export function usePreview(): PreviewState & { ready: boolean } {
  const raw = useSyncExternalStore(
    subscribe,
    () => read() ?? memory ?? "",
    () => null,
  );
  return useMemo(() => ({ ...parse(raw), ready: raw !== null }), [raw]);
}
