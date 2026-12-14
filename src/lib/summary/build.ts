import type { Content, Question } from "@/lib/content/types";
import { buildPlan, taskCode } from "@/lib/plan/build";
import { buildReveal, rowFor } from "@/lib/reveal/build";
import type { RevealRow, RevealView, Voice } from "@/lib/reveal/build";
import { RULES } from "@/lib/rules/config";
import { analyze, categoryCode } from "@/lib/rules/engine";
import type { FamilyInput } from "@/lib/rules/types";

/** A doctor sees health, memory, daily living and connection. A care manager sees everything. */
export type Audience = "doctor" | "care_manager";

/** The most questions listed, so the summary stays on one or two pages. */
export const MAX_QUESTIONS = 8;

export interface Summary {
  contributors: Voice[];
  background: { question: Question; answer: string }[];
  /** What caregivers have seen, by category. Only observations that raised a concern. */
  sections: { name: string; rows: RevealRow[] }[];
  /** What to ask the professional, taken from the plan's tasks. */
  questions: string[];
  lovedOne: RevealView["lovedOne"];
}

/**
 * A short summary to bring to an appointment: what each person has seen, what to ask, and the loved
 * one's own words. It holds answers and wording from the content sheet only, never ID, account or
 * insurance numbers.
 */
export function buildSummary(family: FamilyInput, content: Content, audience: Audience): Summary {
  const codes: readonly string[] = audience === "doctor" ? RULES.stageCategories : RULES.rankOrder;
  const analysis = analyze(family, content);
  const caregivers = family.people.filter((person) => person.role !== RULES.lovedOneRole);
  const reveal = buildReveal(family, content);

  const background = RULES.summaryBackground
    .map((id) => ({ question: content.questions.find((q) => q.id === id), answer: family.setup[id] }))
    .filter((entry): entry is { question: Question; answer: string } => !!entry.question && !!entry.answer);

  const sections = codes
    .map((code) => ({
      name: analysis.nameByCode.get(code) ?? code,
      rows: content.questions
        .filter((q) => categoryCode(q.id) === code && analysis.concernIds.has(q.id))
        .map((q) => rowFor(q, caregivers)),
    }))
    .filter((section) => section.rows.length > 0);

  // Every flagged task, whatever the pace or stage, in plan order.
  const plan = buildPlan(family, content, { pace: "fast", settled: true });
  const tasks = [
    ...plan.today,
    ...plan.thisWeek,
    ...plan.firstTasks,
    ...plan.focus.flatMap((group) => group.tasks),
    ...plan.later.flatMap((group) => group.tasks),
  ].map((item) => item.task);
  const questions = [...new Set(tasks.filter((task) => codes.includes(taskCode(task)) && task.ask_them).map((task) => task.ask_them))].slice(
    0,
    MAX_QUESTIONS,
  );

  return { contributors: reveal.caregivers, background, sections, questions, lovedOne: reveal.lovedOne };
}
