import type { Content, Question } from "@/lib/content/types";

import { LEVEL_ORDER, RULES } from "./config";
import type { Evaluation, FamilyInput, FamilyPerson, Level, RevealLabel, Stage } from "./types";

/** "HM1" belongs to category "HM". The prefix, not the display name, identifies a category. */
export function categoryCode(id: string): string {
  return id.match(/^[A-Z]+/)?.[0] ?? "";
}

const isUnseen = (answer: string) => (RULES.unseenAnswers as readonly string[]).includes(answer);

/** An unanswered question counts as the first answer that raises no concern (rule note 1). */
export function defaultAnswer(q: Question): string {
  return q.answer_options.find((option) => option !== q.concern_answer && !isUnseen(option)) ?? "";
}

function answerOf(person: FamilyPerson, q: Question): string {
  return person.answers[q.id] ?? defaultAnswer(q);
}

function caregiversOf(family: FamilyInput): FamilyPerson[] {
  return family.people.filter((person) => person.role !== RULES.lovedOneRole);
}

function linkedTasks(q: Question): string[] {
  return q.links.filter((link) => link.startsWith("T-"));
}

/**
 * The side-by-side label for every question in the reveal, including "Aligned".
 * Empty when fewer than two caregivers have answered: there is nothing to compare.
 * First match wins: Talk about it, Blind spot, Find out, Shared gap, Aligned (rule note 9).
 */
export function revealLabels(family: FamilyInput, content: Content): Record<string, RevealLabel> {
  const caregivers = caregiversOf(family);
  const labels: Record<string, RevealLabel> = {};
  if (caregivers.length < 2) return labels;

  for (const q of content.questions) {
    if (q.in_side_by_side !== RULES.comparedInReveal || q.weight === 0) continue;
    // Follow-ups are only shown to a person whose own answers flagged the category (R03). If nobody
    // answered one it is left out, and a person who was not asked counts as "has not seen" (rule note 15).
    const followUp = q.pass === "Follow-up";
    const given: (string | undefined)[] = caregivers.map((person) => (followUp ? person.answers[q.id] : answerOf(person, q)));
    if (given.every((answer) => answer === undefined)) continue;

    const notSeen = (answer: string | undefined) => answer === undefined || isUnseen(answer);
    const clear = new Set(given.filter((answer) => !notSeen(answer)));
    const sharedGap = (RULES.sharedGapCategories as readonly string[]).includes(categoryCode(q.id));

    if (clear.size >= 2) labels[q.id] = "Talk about it"; // R22
    else if (clear.size === 1 && given.some(notSeen)) labels[q.id] = "Blind spot"; // R23
    else if (clear.size === 0) labels[q.id] = "Find out"; // R24
    else if (sharedGap && given.every((answer) => answer === q.concern_answer)) labels[q.id] = "Shared gap"; // R25
    else labels[q.id] = "Aligned"; // R21
  }
  return labels;
}

/**
 * Turns a family's answers into a stage, a level per category, a top three and side-by-side labels.
 * Deterministic: the same answers always give the same result. No AI is involved.
 * Must agree with scripts/reference_scoring.py for every family in tests/scenarios.json.
 */
export function evaluate(family: FamilyInput, content: Content): Evaluation {
  return analyze(family, content).evaluation;
}

/** Everything `evaluate` works out, plus the working that the plan screen needs. */
export interface Analysis {
  evaluation: Evaluation;
  /** IDs of the questions that got their concern answer from a caregiver. */
  concernIds: Set<string>;
  /** Level per category code (HM, MT, ...). */
  levelByCode: Map<string, Level>;
  /** Display name per category code, from the content. */
  nameByCode: Map<string, string>;
  /** The top three as category codes, in the same order as `evaluation.top3`. */
  top3Codes: string[];
  /** The stage this family would be in without the crisis triggers. Used once things have settled. */
  calmStage: Stage;
  recentEvent: boolean;
}

export function analyze(family: FamilyInput, content: Content): Analysis {
  const { setup } = family;
  const caregivers = caregiversOf(family);
  const scoredCodes: string[] = [...RULES.rankOrder, RULES.caregiverCategory];

  // A category's display name comes from the content, looked up by its ID prefix.
  const nameOf = new Map<string, string>();
  for (const q of content.questions) {
    const code = categoryCode(q.id);
    if (!nameOf.has(code)) nameOf.set(code, q.category);
  }
  const present = (code: string) => nameOf.has(code);

  const weightOf = (q: Question) =>
    q.id === RULES.livesAlone.raises && setup[RULES.livesAlone.question] === RULES.livesAlone.answer
      ? RULES.livesAlone.toWeight // R36
      : q.weight;

  // R01: a concern from any one caregiver counts, once.
  const concerns = content.questions.filter(
    (q) =>
      q.weight > 0 &&
      scoredCodes.includes(categoryCode(q.id)) &&
      caregivers.some((person) => answerOf(person, q) === q.concern_answer),
  );
  const concernIds = new Set(concerns.map((q) => q.id));

  // R04 to R06: a level per category.
  const levelByCode = new Map<string, Level>();
  for (const code of scoredCodes.filter(present)) {
    const mine = concerns.filter((q) => categoryCode(q.id) === code);
    const score = mine.reduce((sum, q) => sum + weightOf(q), 0);
    if (score >= RULES.actScore || mine.some((q) => weightOf(q) === RULES.actWeight)) levelByCode.set(code, "Act");
    else if (score >= RULES.watchScore) levelByCode.set(code, "Watch");
    else levelByCode.set(code, "Steady");
  }
  const levelOf = (code: string): Level => levelByCode.get(code) ?? "Steady";

  // R10: tasks that sit above the plan.
  const urgentTasks = (urgency: Question["urgency"]) =>
    [...new Set(concerns.filter((q) => q.urgency === urgency).flatMap(linkedTasks))].sort();
  const todayTasks = urgentTasks("Today");
  const thisWeekTasks = urgentTasks("This week");

  // R07 to R09: the stage. A "This week" task does not start crisis mode (rule note 6).
  const { question: eventQuestion, answer: eventAnswer } = RULES.recentEvent;
  const recentEvent =
    setup[eventQuestion] === eventAnswer || caregivers.some((person) => person.answers[eventQuestion] === eventAnswer);
  const stageLevels = RULES.stageCategories.filter(present).map(levelOf);
  const calmStage: Stage =
    stageLevels.includes("Act") || stageLevels.filter((level) => level === "Watch").length >= 2
      ? "Things are changing"
      : "Getting ahead";
  const stage: Stage = recentEvent || todayTasks.length > 0 ? "In a crisis" : calmStage;

  // R11: rank by level. Sorting is stable, so ties keep the order in RULES.rankOrder.
  const ranked = RULES.rankOrder
    .filter(present)
    .sort((a, b) => LEVEL_ORDER.indexOf(levelOf(a)) - LEVEL_ORDER.indexOf(levelOf(b)));
  const top3: string[] = ranked.slice(0, 3);

  // R12: with no health care proxy or power of attorney, Legal is always in the top three.
  const legalGap = content.questions.filter(
    (q) => (RULES.legalFloorQuestions as readonly string[]).includes(q.id) && concernIds.has(q.id),
  );
  if (legalGap.length > 0 && present(RULES.legalCategory) && !top3.includes(RULES.legalCategory)) {
    top3[Math.min(2, top3.length)] = RULES.legalCategory;
  }

  // R13: if memory is changing, the missing documents go first, while the loved one can still sign.
  const firstTasks = legalGap.length > 0 && levelOf(RULES.memoryCategory) !== "Steady" ? legalGap.flatMap(linkedTasks) : [];

  const labels = revealLabels(family, content);
  const labelsOtherThanAligned = Object.fromEntries(Object.entries(labels).filter(([, label]) => label !== "Aligned"));

  const evaluation: Evaluation = {
    stage,
    levels: Object.fromEntries(scoredCodes.filter(present).map((code) => [nameOf.get(code)!, levelOf(code)])),
    top3: top3.map((code) => nameOf.get(code)!),
    today_tasks: todayTasks,
    this_week_tasks: thisWeekTasks,
    first_tasks: firstTasks,
    show_caregiver_item: concernIds.has(RULES.overwhelmedQuestion), // R14
    labels_other_than_aligned: labelsOtherThanAligned,
  };
  return { evaluation, concernIds, levelByCode, nameByCode: nameOf, top3Codes: top3, calmStage, recentEvent };
}
