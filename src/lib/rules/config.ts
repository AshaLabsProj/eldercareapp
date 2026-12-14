// The Rules tab of the content sheet, written as settings the engine can use.
//
// Categories are named here by the two-letter prefix of their question IDs (HM, MT, ...),
// never by their display name, so the owner can reword a category in the sheet freely.
// Each line names the rule it comes from. Changing one is a rule change: update the Rules tab,
// scripts/reference_scoring.py and docs/rule-notes.md together, then regenerate the answer key.

export const RULES = {
  /** R11: tie-break order when two categories are at the same level. */
  rankOrder: ["HM", "MT", "DL", "LD", "MB", "CM"],
  /** R08: only these categories decide the stage. */
  stageCategories: ["HM", "MT", "DL", "CM"],
  /** R14: scored for its level, shown as a fourth item, never ranked. */
  caregiverCategory: "CC",
  /** R25: a concern everyone shares in these categories is a "Shared gap". */
  sharedGapCategories: ["LD", "MB"],
  legalCategory: "LD",
  memoryCategory: "MT",

  /** R05 and R06. */
  watchScore: 2,
  actScore: 5,
  actWeight: 3,

  /** R02: answers that mean "I am not in a position to say". */
  unseenAnswers: ["Haven't seen", "Not sure"],
  /** The value in the sheet's "In the side-by-side view" column that puts a question in the reveal. */
  comparedInReveal: "Yes",
  lovedOneRole: "Loved one",

  /** R07: a hospital stay, ER visit, serious fall or sudden change in the last 30 days. */
  recentEvent: { question: "SU3", answer: "Yes" },
  /** R36: living alone makes the emergency-help question count for more. */
  livesAlone: { question: "SU2", answer: "Alone", raises: "DL6", toWeight: 3 },
  /** R12 and R13: the two documents only the loved one can sign. */
  legalFloorQuestions: ["LD1", "LD2"],
  /** R14. */
  overwhelmedQuestion: "CC3",
} as const;

export const LEVEL_ORDER = ["Act", "Watch", "Steady"] as const;
