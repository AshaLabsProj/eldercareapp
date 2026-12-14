import type { Content } from "@/lib/content/types";

import type { Evaluation, FamilyInput } from "./types";

/**
 * Turns a family's answers into a stage, levels, a top three and side-by-side labels.
 *
 * Not built yet. Milestone 1 implements this to match scripts/reference_scoring.py,
 * following the Rules tab and docs/rule-notes.md. The six families in
 * tests/scenarios.json fail until it does.
 */
export function evaluate(family: FamilyInput, content: Content): Evaluation {
  void family;
  void content;
  throw new Error("The rule engine is not built yet. It arrives in Milestone 1.");
}
