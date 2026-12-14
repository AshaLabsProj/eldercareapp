"use client";

import { useMemo, useSyncExternalStore } from "react";

import type { Answers } from "@/lib/assessment/flow";

// PREVIEW ONLY. Answers are kept in this browser tab and nowhere else. Nothing is sent to a server.
// This is replaced by real storage when the database is built.

const KEY = "eldercare.preview.v1";
const listeners = new Set<() => void>();

export interface PreviewState {
  answers: Answers;
  submitted: boolean;
}

const EMPTY: PreviewState = { answers: {}, submitted: false };

function read(): string | null {
  try {
    return window.sessionStorage.getItem(KEY);
  } catch {
    return null; // storage can be blocked; the preview then simply forgets on reload
  }
}

let memory: string | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function savePreview(state: PreviewState) {
  memory = JSON.stringify(state);
  try {
    window.sessionStorage.setItem(KEY, memory);
  } catch {
    // keep it in memory only
  }
  listeners.forEach((listener) => listener());
}

export function clearPreview() {
  memory = null;
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // nothing to clear
  }
  listeners.forEach((listener) => listener());
}

/** The preview answers in this tab. `ready` is false until the browser has been asked. */
export function usePreview(): PreviewState & { ready: boolean } {
  const raw = useSyncExternalStore(
    subscribe,
    () => read() ?? memory ?? "",
    () => null,
  );
  return useMemo(() => {
    if (raw === null) return { ...EMPTY, ready: false };
    if (raw === "") return { ...EMPTY, ready: true };
    try {
      return { ...EMPTY, ...(JSON.parse(raw) as PreviewState), ready: true };
    } catch {
      return { ...EMPTY, ready: true };
    }
  }, [raw]);
}
