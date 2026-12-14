import type { Content } from "./types";
import { LABEL_KEYS, WORDING_KEYS } from "./wording-keys";

const URGENCY = ["Today", "This week", "Routine"];
const PASS = ["Core", "Follow-up"];
const WHEN_SHOWN = ["Proactive", "Reactive", "This week", "Today"];
const YES_NO = ["Yes", "No"];
const ANSWER_TYPES = ["One", "Several", "Up to 3", "Text"];

// Matches the IDs used in the content sheet: tasks (T-HM1), rules (R07), questions (HM1).
const ID_IN_TEXT = /\b(?:T-[A-Z]{2}\d+|R\d{2}|[A-Z]{2}\d+)\b/g;

function duplicates(ids: string[]): string[] {
  const seen = new Set<string>();
  const twice = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) twice.add(id);
    seen.add(id);
  }
  return [...twice];
}

/**
 * Checks that the four content files agree with each other.
 * Returns a list of problems in plain language. An empty list means the content is sound.
 */
export function validateContent(content: Content): string[] {
  const problems: string[] = [];
  const questionIds = new Set(content.questions.map((q) => q.id));
  const ruleIds = new Set(content.rules.map((r) => r.id));
  const taskIds = new Set(content.tasks.map((t) => t.id));
  const known = (id: string) => questionIds.has(id) || ruleIds.has(id) || taskIds.has(id);

  for (const id of duplicates(content.questions.map((q) => q.id))) problems.push(`Question ID ${id} is used twice.`);
  for (const id of duplicates(content.rules.map((r) => r.id))) problems.push(`Rule ID ${id} is used twice.`);
  for (const id of duplicates(content.tasks.map((t) => t.id))) problems.push(`Task ID ${id} is used twice.`);
  for (const name of duplicates(content.documents.map((d) => d.document))) {
    problems.push(`Document "${name}" is listed twice.`);
  }

  // The rule engine groups questions by the letters at the start of their ID (HM, MT, ...).
  const categoryOfPrefix = new Map<string, string>();
  for (const q of content.questions) {
    const prefix = q.id.match(/^[A-Z]+/)?.[0] ?? "";
    const first = categoryOfPrefix.get(prefix);
    if (first === undefined) categoryOfPrefix.set(prefix, q.category);
    else if (first !== q.category) {
      problems.push(`Question ${q.id} is in category "${q.category}", but other ${prefix} questions are in "${first}".`);
    }
  }

  for (const q of content.questions) {
    if (!URGENCY.includes(q.urgency)) problems.push(`Question ${q.id} has an unknown urgency "${q.urgency}".`);
    if (!PASS.includes(q.pass)) problems.push(`Question ${q.id} has an unknown pass "${q.pass}".`);
    if (!ANSWER_TYPES.includes(q.answer_type)) {
      problems.push(`Question ${q.id} has an unknown answer type "${q.answer_type}".`);
    }
    if (!Number.isInteger(q.weight) || q.weight < 0 || q.weight > 3) {
      problems.push(`Question ${q.id} has weight ${q.weight}. It must be 0, 1, 2 or 3.`);
    }
    if (q.weight > 0 && !q.answer_options.includes(q.concern_answer)) {
      problems.push(`Question ${q.id} has concern answer "${q.concern_answer}", which is not one of its answer options.`);
    }
    for (const link of q.links) {
      if (link.startsWith("T-") ? !taskIds.has(link) : !ruleIds.has(link)) {
        problems.push(`Question ${q.id} links to ${link}, which does not exist.`);
      }
    }
  }

  for (const r of content.rules) {
    for (const id of `${r.when} ${r.then}`.match(ID_IN_TEXT) ?? []) {
      if (!known(id)) problems.push(`Rule ${r.id} mentions ${id}, which does not exist.`);
    }
  }

  for (const t of content.tasks) {
    if (!WHEN_SHOWN.includes(t.when_shown)) problems.push(`Task ${t.id} has an unknown "when shown" value "${t.when_shown}".`);
    if (!YES_NO.includes(t.crisis_kit)) problems.push(`Task ${t.id} has crisis kit "${t.crisis_kit}". It must be Yes or No.`);
    if (t.triggered_by.length === 0) problems.push(`Task ${t.id} is not triggered by any question or rule.`);
    for (const id of t.triggered_by) {
      if (!questionIds.has(id) && !ruleIds.has(id)) {
        problems.push(`Task ${t.id} is triggered by ${id}, which does not exist.`);
      }
    }
  }

  for (const d of content.documents) {
    if (!YES_NO.includes(d.crisis_kit)) problems.push(`Document "${d.document}" has crisis kit "${d.crisis_kit}". It must be Yes or No.`);
    if (!taskIds.has(d.related_task)) {
      problems.push(`Document "${d.document}" points to task ${d.related_task}, which does not exist.`);
    }
  }

  const labelKeys = new Set(content.labels.map((l) => l.key));
  for (const key of LABEL_KEYS) {
    if (!labelKeys.has(key)) problems.push(`The Labels tab has no row with the key "${key}".`);
  }
  for (const label of content.labels) {
    if (!label.shown_as) problems.push(`Label "${label.key}" has nothing in "Shown as".`);
  }

  for (const name of duplicates(content.resources.map((r) => r.name))) problems.push(`Resource "${name}" is listed twice.`);
  for (const resource of content.resources) {
    if (!resource.link.startsWith("https://")) problems.push(`Resource "${resource.name}" needs a link that starts with https://.`);
    for (const code of resource.categories) {
      if (!categoryOfPrefix.has(code)) problems.push(`Resource "${resource.name}" lists category ${code}, which no question uses.`);
    }
  }

  const wordingText = new Map(content.wording.map((w) => [w.key, w.text]));
  for (const key of WORDING_KEYS) {
    if (!wordingText.get(key)) problems.push(`The Wording tab has no text for "${key}".`);
  }

  return problems;
}
