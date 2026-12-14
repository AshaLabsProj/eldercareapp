import { describe, expect, it } from "vitest";

import { content, validateContent } from "@/lib/content";
import type { Content } from "@/lib/content";
import { buildDocuments, hasSensitiveNumber } from "@/lib/documents/build";
import { buildHelp } from "@/lib/help/build";
import { sampleFamilies } from "@/lib/preview/families";
import { buildSummary, MAX_QUESTIONS } from "@/lib/summary/build";

const family = (id: string) => sampleFamilies.find((sample) => sample.id === id)!;

describe("the document locator", () => {
  it("lists every document, with the emergency ones first", () => {
    const view = buildDocuments(content, {});
    expect(view.total).toBe(content.documents.length);
    expect(view.kit.length + view.rest.length).toBe(view.total);
    expect(view.kit.every((row) => row.item.crisis_kit === "Yes")).toBe(true);
    expect(view.kit.length).toBeGreaterThan(0);
    expect(view.known).toBe(0);
  });

  it("counts a document as located only on the first status option", () => {
    const first = content.documents[0];
    const [located, unsure] = first.status_options;
    expect(buildDocuments(content, { [first.document]: { status: located, location: "Blue folder, hall cupboard" } }).known).toBe(1);
    expect(buildDocuments(content, { [first.document]: { status: unsure } }).known).toBe(0);
    expect(buildDocuments(content, { [first.document]: { status: "Something else" } }).kit[0].status).toBeNull();
  });

  it("links each document to the plan step that puts it in place", () => {
    const view = buildDocuments(content, {});
    expect([...view.kit, ...view.rest].every((row) => row.task !== undefined)).toBe(true);
  });

  it("spots account, ID and phone numbers, but not ordinary places", () => {
    expect(hasSensitiveNumber("Account 4417 2291 0038")).toBe(true);
    expect(hasSensitiveNumber("SSN 123-45-6789")).toBe(true);
    expect(hasSensitiveNumber("Policy no. 88213377")).toBe(true);
    expect(hasSensitiveNumber("Blue folder, 2nd drawer of the desk")).toBe(false);
    expect(hasSensitiveNumber("Safe deposit box 214 at the bank on 5th Street")).toBe(false);
    expect(hasSensitiveNumber("With the lawyer since 2019")).toBe(false);
  });
});

describe("the visit summary (Milestone 4 check)", () => {
  it("shows a doctor only health, memory, daily living and connection", () => {
    const summary = buildSummary(family("S2"), content, "doctor");
    expect(summary.sections.map((section) => section.name)).toEqual(["Health and medications", "Memory and thinking"]);
    expect(summary.sections[1].rows.map((row) => row.question.id)).toEqual(["MT1", "MT2"]);
    expect(summary.contributors.map((person) => person.name)).toEqual(["Maya", "Daniel"]);
  });

  it("shows a care manager legal and money matters too", () => {
    const summary = buildSummary(family("S2"), content, "care_manager");
    expect(summary.sections.map((section) => section.name)).toContain("Legal and documents");
  });

  it("lists what to ask, taken from the plan's tasks, without repeats and capped", () => {
    const summary = buildSummary(family("S2"), content, "doctor");
    expect(summary.questions).toContain("Are any of these risky together, or no longer needed?");
    expect(new Set(summary.questions).size).toBe(summary.questions.length);
    expect(summary.questions.length).toBeLessThanOrEqual(MAX_QUESTIONS);
  });

  it("includes the background and the loved one's own words when there are any", () => {
    const summary = buildSummary(family("S7"), content, "doctor");
    expect(summary.background.map((entry) => entry.question.id)).toEqual(["SU6", "SU2"]);
    expect(summary.lovedOne?.name).toBe("Mum");
  });

  it("never contains an ID, account or insurance number, for any sample family", () => {
    for (const sample of sampleFamilies) {
      for (const audience of ["doctor", "care_manager"] as const) {
        const summary = buildSummary(sample, content, audience);
        const text = JSON.stringify([
          summary.background.map((entry) => [entry.question.question, entry.answer]),
          summary.sections.map((section) => section.rows.map((row) => [row.question.question, row.answers])),
          summary.questions,
          summary.lovedOne?.rows.map((row) => [row.question.question, row.answer]),
        ]);
        expect(hasSensitiveNumber(text), `${sample.id} ${audience}`).toBe(false);
      }
    }
  });
});

describe("people who can help", () => {
  it("puts resources for what the family is working on first", () => {
    const view = buildHelp(family("S2"), content); // health, memory and legal are flagged
    const names = view.forYou.map((resource) => resource.name);
    expect(names).toContain("Alzheimer's Association");
    expect(names).toContain("National Academy of Elder Law Attorneys");
    expect(names).not.toContain("Caregiver Action Network");
    const total = view.forYou.length + view.rest.reduce((sum, group) => sum + group.resources.length, 0);
    expect(total).toBe(content.resources.length);
  });

  it("adds caregiver support when a caregiver feels overwhelmed", () => {
    const names = buildHelp(family("S5"), content).forYou.map((resource) => resource.name);
    expect(names).toContain("Caregiver Action Network");
    expect(names).toContain("Eldercare Locator");
  });

  it("covers local help, caregiver support and home health", () => {
    const kinds = new Set(content.resources.map((resource) => resource.kind));
    expect([...kinds]).toEqual(expect.arrayContaining(["Local help", "Caregiver support", "Home health"]));
  });

  it("catches a resource with a bad link or an unknown category", () => {
    const broken: Content = structuredClone(content);
    broken.resources[0].link = "eldercare.acl.gov";
    broken.resources[1].categories = ["ZZ"];
    const problems = validateContent(broken).join("\n");
    expect(problems).toContain("needs a link that starts with https://");
    expect(problems).toContain("lists category ZZ, which no question uses");
  });
});
