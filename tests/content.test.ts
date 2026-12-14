import { describe, expect, it } from "vitest";

import { content, validateContent } from "@/lib/content";
import type { Content } from "@/lib/content";

describe("content sheet", () => {
  it("loads all four files", () => {
    expect(content.questions.length).toBeGreaterThan(0);
    expect(content.rules.length).toBeGreaterThan(0);
    expect(content.tasks.length).toBeGreaterThan(0);
    expect(content.documents.length).toBeGreaterThan(0);
  });

  it("has no broken links between questions, rules, tasks and documents", () => {
    expect(validateContent(content)).toEqual([]);
  });

  it("catches a question that links to a task that does not exist", () => {
    const broken: Content = structuredClone(content);
    broken.questions[0].links = ["T-ZZ9"];
    expect(validateContent(broken)).toContain(`Question ${broken.questions[0].id} links to T-ZZ9, which does not exist.`);
  });

  it("catches a document that points to a missing task", () => {
    const broken: Content = structuredClone(content);
    broken.documents[0].related_task = "T-ZZ9";
    expect(validateContent(broken).join("\n")).toContain("points to task T-ZZ9, which does not exist.");
  });

  it("catches a question filed under the wrong category for its ID", () => {
    const broken: Content = structuredClone(content);
    const second = broken.questions.find((q) => q.id === "HM2")!;
    second.category = "Somewhere else";
    expect(validateContent(broken).join("\n")).toContain('Question HM2 is in category "Somewhere else"');
  });

  it("catches a missing sentence or label", () => {
    const broken: Content = structuredClone(content);
    broken.wording = broken.wording.filter((w) => w.key !== "reveal.title");
    broken.labels = broken.labels.filter((l) => l.key !== "Blind spot");
    const problems = validateContent(broken);
    expect(problems).toContain('The Wording tab has no text for "reveal.title".');
    expect(problems).toContain('The Labels tab has no row with the key "Blind spot".');
  });

  it("catches a rule that mentions an ID that does not exist", () => {
    const broken: Content = structuredClone(content);
    broken.rules[0].then = "Show T-ZZ9";
    expect(validateContent(broken)).toContain(`Rule ${broken.rules[0].id} mentions T-ZZ9, which does not exist.`);
  });
});
