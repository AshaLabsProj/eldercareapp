// Inputs and outputs of the rule engine. They mirror tests/scenarios.json,
// whose expected results come from scripts/reference_scoring.py (the answer key).

export type Stage = "Getting ahead" | "Things are changing" | "In a crisis";
export type Level = "Steady" | "Watch" | "Act";
export type RevealLabel = "Aligned" | "Talk about it" | "Blind spot" | "Find out" | "Shared gap";

export interface FamilyPerson {
  name: string;
  role: "Lead caregiver" | "Caregiver" | "Loved one";
  sees?: string;
  /** Question ID to the answer given. Unanswered questions count as "no concern". */
  answers: Record<string, string>;
}

export interface FamilyInput {
  /** Setup answers by question ID, for example { SU2: "Alone", SU3: "No" }. */
  setup: Record<string, string>;
  people: FamilyPerson[];
}

export interface Evaluation {
  stage: Stage;
  /** Level per category name. */
  levels: Record<string, Level>;
  /** The three categories shown in the plan, most pressing first. */
  top3: string[];
  today_tasks: string[];
  this_week_tasks: string[];
  /** Tasks that jump to the front of the plan (rule R13). */
  first_tasks: string[];
  show_caregiver_item: boolean;
  /** Side-by-side labels by question ID, leaving out rows that are simply "Aligned". */
  labels_other_than_aligned: Record<string, RevealLabel>;
}
