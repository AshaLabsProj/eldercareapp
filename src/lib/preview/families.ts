import type { FamilyInput } from "@/lib/rules/types";

import scenarios from "../../../tests/scenarios.json";

// PREVIEW ONLY. Until the database exists, the screens run on the example families from the
// answer key. This file goes away when real families are stored.

export interface SampleFamily extends FamilyInput {
  id: string;
  title: string;
}

export const sampleFamilies = scenarios as unknown as SampleFamily[];

/** The sibling a preview user's own answers are compared with: lives far away, visits rarely. */
export const sampleSibling = sampleFamilies.find((family) => family.id === "S2")!.people[1];
