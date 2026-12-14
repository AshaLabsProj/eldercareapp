import documents from "@content/documents.json";
import questions from "@content/questions.json";
import rules from "@content/rules.json";
import tasks from "@content/tasks.json";

import type { Content } from "./types";
import { validateContent } from "./validate";

export type * from "./types";
export { validateContent } from "./validate";

/**
 * Everything the app says and decides, loaded from content/*.json.
 * If the files disagree with each other, this throws, which stops the build.
 */
export const content = { questions, rules, tasks, documents } as Content;

const problems = validateContent(content);
if (problems.length > 0) {
  throw new Error(
    `The content sheet has ${problems.length} problem(s). Fix the sheet, then run "npm run content".\n- ` +
      problems.join("\n- "),
  );
}
