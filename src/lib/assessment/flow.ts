import type { Question } from "@/lib/content/types";
import { categoryCode } from "@/lib/rules/engine";

/** Values of the sheet's "Who answers" column that decide who sees a question. */
export const WHO = { lovedOne: "Loved one", leadOnly: "Lead only" } as const;

/** Several answers to one question are stored together, separated like this. */
export const ANSWER_SEPARATOR = "; ";

export type AssessmentRole = "lead" | "caregiver";
export type Answers = Record<string, string>;

/**
 * The questions one caregiver should be asked, in order, given what they have answered so far.
 *
 * Core questions always appear. A category's follow-up questions appear only once one of that
 * person's core answers in the category is its concern answer (rule R03). Changing that answer
 * back removes the follow-ups again.
 */
export function questionsToAsk(questions: Question[], answers: Answers, role: AssessmentRole): Question[] {
  const mine = questions.filter(
    (q) => q.who_answers !== WHO.lovedOne && (role === "lead" || q.who_answers !== WHO.leadOnly),
  );

  const byCategory = new Map<string, Question[]>();
  for (const q of mine) {
    const code = categoryCode(q.id);
    byCategory.set(code, [...(byCategory.get(code) ?? []), q]);
  }

  const toAsk: Question[] = [];
  for (const group of byCategory.values()) {
    const core = group.filter((q) => q.pass === "Core");
    const flagged = core.some((q) => q.weight > 0 && answers[q.id] === q.concern_answer);
    toAsk.push(...core, ...(flagged ? group.filter((q) => q.pass === "Follow-up") : []));
  }
  return toAsk;
}

/** Keeps only answers to questions that are still being asked, dropping stale follow-up answers. */
export function answersThatCount(questions: Question[], answers: Answers, role: AssessmentRole): Answers {
  const asked = new Set(questionsToAsk(questions, answers, role).map((q) => q.id));
  return Object.fromEntries(Object.entries(answers).filter(([id, answer]) => asked.has(id) && answer !== ""));
}

/** Position of the first question that still needs an answer, or -1 when everything is answered. */
export function firstUnanswered(toAsk: Question[], answers: Answers): number {
  return toAsk.findIndex((q) => !answers[q.id]);
}

/** True for the first follow-up shown in a category, where a short thank-you line appears. */
export function startsFollowUps(toAsk: Question[], index: number): boolean {
  const q = toAsk[index];
  const previous = toAsk[index - 1];
  return q?.pass === "Follow-up" && previous?.pass === "Core";
}
