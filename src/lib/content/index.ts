import documents from "@content/documents.json";
import labels from "@content/labels.json";
import questions from "@content/questions.json";
import resources from "@content/resources.json";
import rules from "@content/rules.json";
import tasks from "@content/tasks.json";
import wording from "@content/wording.json";

import type { Content } from "./types";
import type { WordingKey } from "./wording-keys";
import { validateContent } from "./validate";

export type * from "./types";
export { validateContent } from "./validate";
export type { WordingKey } from "./wording-keys";

/**
 * Everything the app says and decides, loaded from content/*.json.
 * If the files disagree with each other, this throws, which stops the build.
 */
export const content = { questions, rules, tasks, documents, labels, wording, resources } as Content;

const problems = validateContent(content);
if (problems.length > 0) {
  throw new Error(
    `The content sheet has ${problems.length} problem(s). Fix the sheet, then run "npm run content".\n- ` +
      problems.join("\n- "),
  );
}

const textOf = new Map(content.wording.map((w) => [w.key, w.text]));

/** One of the app's own sentences from the Wording tab, with any {placeholders} filled in. */
export function say(key: WordingKey, values: Record<string, string | number> = {}): string {
  const text = textOf.get(key) ?? "";
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in values ? String(values[name]) : whole));
}
