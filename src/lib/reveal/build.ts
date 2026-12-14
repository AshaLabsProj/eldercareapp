import type { Content, Label, Question } from "@/lib/content/types";
import { RULES } from "@/lib/rules/config";
import { categoryCode, defaultAnswer, revealLabels } from "@/lib/rules/engine";
import type { FamilyInput, FamilyPerson } from "@/lib/rules/types";

import { WHO } from "../assessment/flow";

export interface Voice {
  name: string;
  /** How often this person sees the loved one, when known. */
  sees?: string;
}

export interface VoiceAnswer {
  name: string;
  /** The answer to show, or null when this person was not asked the question. */
  answer: string | null;
}

export interface RevealRow {
  question: Question;
  answers: VoiceAnswer[];
  /** True when everyone gave the same answer, so the row can be shown as one line. */
  same: boolean;
}

export interface RevealSection {
  label: Label;
  rows: RevealRow[];
}

export interface RevealView {
  caregivers: Voice[];
  /** One section per label that has rows, in the order set on the Labels tab. */
  sections: RevealSection[];
  total: number;
  aligned: number;
  /** Caregiver capacity answers: shown as each person's load, never compared (rule R26). */
  load: RevealRow[];
  /** The loved one's own answers, in their own section (rule R27). */
  lovedOne: { name: string; rows: { question: Question; answer: string }[] } | null;
}

function shownAnswer(person: FamilyPerson, q: Question): string | null {
  const given = person.answers[q.id];
  if (given !== undefined) return given;
  // A core question everyone is asked: an unanswered one counts as "no concern" (rule note 1).
  // A follow-up this person never saw was simply not asked.
  return q.pass === "Core" ? defaultAnswer(q) : null;
}

/** One question with each person's answer beside it. */
export function rowFor(q: Question, people: FamilyPerson[]): RevealRow {
  const answers = people.map((person) => ({ name: person.name, answer: shownAnswer(person, q) }));
  const same = answers.every((a) => a.answer !== null && a.answer === answers[0].answer);
  return { question: q, answers, same };
}

/** Everything the side-by-side screen shows for one family, worked out from the rule engine's labels. */
export function buildReveal(family: FamilyInput, content: Content): RevealView {
  const caregivers = family.people.filter((person) => person.role !== RULES.lovedOneRole);
  const lovedOnePerson = family.people.find((person) => person.role === RULES.lovedOneRole);
  const labels = revealLabels(family, content);

  const sections = [...content.labels]
    .sort((a, b) => a.order - b.order)
    .map((label) => ({
      label,
      rows: content.questions.filter((q) => labels[q.id] === label.key).map((q) => rowFor(q, caregivers)),
    }))
    .filter((section) => section.rows.length > 0);

  const total = Object.keys(labels).length;
  const aligned = Object.values(labels).filter((label) => label === "Aligned").length;

  const load = content.questions
    .filter((q) => categoryCode(q.id) === RULES.caregiverCategory)
    .filter((q) => caregivers.some((person) => person.answers[q.id] !== undefined))
    .map((q) => ({
      question: q,
      answers: caregivers.map((person) => ({ name: person.name, answer: person.answers[q.id] ?? null })),
      same: false,
    }));

  const lovedOne = lovedOnePerson
    ? {
        name: lovedOnePerson.name,
        rows: content.questions
          .filter((q) => q.who_answers === WHO.lovedOne && lovedOnePerson.answers[q.id])
          .map((q) => ({ question: q, answer: lovedOnePerson.answers[q.id] })),
      }
    : null;

  return {
    caregivers: caregivers.map((person) => ({ name: person.name, sees: person.sees })),
    sections,
    total,
    aligned,
    load,
    lovedOne: lovedOne && lovedOne.rows.length > 0 ? lovedOne : null,
  };
}
