import { describe, expect, it } from "vitest";

import type { Content, Question } from "@/lib/content";
import { evaluate, revealLabels } from "@/lib/rules/engine";
import type { FamilyInput, FamilyPerson } from "@/lib/rules/types";

// A small made-up content sheet, so these tests keep working when the real sheet is edited.
// They pin down the edges of each rule. The real sheet is covered by scenarios.test.ts.
const STD = ["Yes", "No", "Haven't seen", "Not sure"];

function q(id: string, category: string, concern: string, weight: number, extra: Partial<Question> = {}): Question {
  return {
    id,
    category,
    question: id,
    concern_answer: concern,
    weight,
    urgency: "Routine",
    pass: "Core",
    who_answers: "Each caregiver",
    answer_options: STD,
    in_side_by_side: "Yes",
    why_we_ask: "",
    source: "",
    links: [],
    answer_type: "One",
    ...extra,
  };
}

const sheet: Content = {
  questions: [
    q("HM1", "Health", "Yes", 3),
    q("HM2", "Health", "No", 2),
    q("HM3", "Health", "Yes", 2),
    q("HM4", "Health", "Yes", 1),
    q("HM5", "Health", "Yes", 2, { pass: "Follow-up" }),
    q("MT1", "Memory", "Yes", 2),
    q("MT2", "Memory", "Yes", 1),
    q("DL4", "Daily living", "Yes", 3, {
      urgency: "This week",
      links: ["T-DL8"],
      answer_options: [...STD, "Doesn't drive"],
    }),
    q("DL6", "Daily living", "No", 2),
    q("LD1", "Legal", "No", 2, { links: ["T-LD1"] }),
    q("LD2", "Legal", "No", 2, { links: ["T-LD2"] }),
    q("MB1", "Money", "Yes", 2),
    q("MB5", "Money", "Yes", 3, { urgency: "Today", links: ["T-MB6"] }),
    q("CM1", "Connection", "No", 2),
    q("CC3", "Caregiver", "Yes", 3, { in_side_by_side: "Shown as each person's load" }),
  ],
  rules: [],
  tasks: [],
  documents: [],
  labels: [],
  wording: [],
  resources: [],
};

const person = (name: string, answers: Record<string, string>, role: FamilyPerson["role"] = "Caregiver"): FamilyPerson => ({
  name,
  role,
  answers,
});
const family = (people: FamilyPerson[], setup: Record<string, string> = {}): FamilyInput => ({ setup, people });
const run = (people: FamilyPerson[], setup: Record<string, string> = {}) => evaluate(family(people, setup), sheet);

describe("levels", () => {
  it("is Steady when nothing is answered", () => {
    const result = run([person("A", {})]);
    expect(Object.values(result.levels).every((level) => level === "Steady")).toBe(true);
    expect(result.stage).toBe("Getting ahead");
  });

  it("is Steady at a score of 1, Watch from 2 to 4, Act at 5", () => {
    expect(run([person("A", { HM4: "Yes" })]).levels.Health).toBe("Steady");
    expect(run([person("A", { HM3: "Yes" })]).levels.Health).toBe("Watch");
    expect(run([person("A", { HM2: "No", HM3: "Yes" })]).levels.Health).toBe("Watch");
    expect(run([person("A", { HM2: "No", HM3: "Yes", HM4: "Yes" })]).levels.Health).toBe("Act");
  });

  it("is Act on a single weight-3 concern", () => {
    expect(run([person("A", { HM1: "Yes" })]).levels.Health).toBe("Act");
  });

  it("counts a concern once, however many people report it", () => {
    const result = run([person("A", { HM3: "Yes" }), person("B", { HM3: "Yes" }), person("C", { HM3: "Yes" })]);
    expect(result.levels.Health).toBe("Watch");
  });

  it("scores zero for Haven't seen and Not sure", () => {
    expect(run([person("A", { HM1: "Haven't seen", HM3: "Not sure" })]).levels.Health).toBe("Steady");
  });

  it("never scores the loved one's own answers", () => {
    const result = run([person("A", {}), person("Mum", { HM1: "Yes", MB5: "Yes" }, "Loved one")]);
    expect(result.levels.Health).toBe("Steady");
    expect(result.today_tasks).toEqual([]);
  });

  it("raises the emergency-help question to Act when they live alone", () => {
    expect(run([person("A", { DL6: "No" })]).levels["Daily living"]).toBe("Watch");
    expect(run([person("A", { DL6: "No" })], { SU2: "Alone" }).levels["Daily living"]).toBe("Act");
  });
});

describe("stage", () => {
  it("stays Getting ahead when only Legal and Money are flagged", () => {
    const result = run([person("A", { LD1: "No", LD2: "No", MB1: "Yes" })]);
    expect(result.levels.Legal).toBe("Watch");
    expect(result.stage).toBe("Getting ahead");
  });

  it("stays Getting ahead with one category at Watch, and changes with two", () => {
    expect(run([person("A", { HM3: "Yes" })]).stage).toBe("Getting ahead");
    expect(run([person("A", { HM3: "Yes", CM1: "No" })]).stage).toBe("Things are changing");
  });

  it("is Things are changing when a health category is at Act", () => {
    expect(run([person("A", { HM1: "Yes" })]).stage).toBe("Things are changing");
  });

  it("is In a crisis after a recent event, from setup or from any caregiver", () => {
    expect(run([person("A", {})], { SU3: "Yes" }).stage).toBe("In a crisis");
    expect(run([person("A", {}), person("B", { SU3: "Yes" })]).stage).toBe("In a crisis");
    expect(run([person("A", {})], { SU3: "No" }).stage).toBe("Getting ahead");
  });

  it("is In a crisis when a Today task is triggered, but not for a This week task", () => {
    const today = run([person("A", { MB5: "Yes" })]);
    expect(today.today_tasks).toEqual(["T-MB6"]);
    expect(today.stage).toBe("In a crisis");

    const thisWeek = run([person("A", { DL4: "Yes" })]);
    expect(thisWeek.this_week_tasks).toEqual(["T-DL8"]);
    expect(thisWeek.stage).toBe("Things are changing");
  });
});

describe("the top three", () => {
  it("ranks by level, then by the fixed order", () => {
    const result = run([person("A", { CM1: "No", MT1: "Yes", HM1: "Yes" })]);
    expect(result.top3).toEqual(["Health", "Memory", "Connection"]);
  });

  it("always includes Legal when a signing document is missing", () => {
    const result = run([person("A", { HM3: "Yes", MT1: "Yes", DL6: "No", LD1: "No" })]);
    expect(result.top3).toEqual(["Health", "Memory", "Legal"]);
  });

  it("puts the missing documents first only when memory is changing", () => {
    expect(run([person("A", { LD1: "No", LD2: "No" })]).first_tasks).toEqual([]);
    expect(run([person("A", { LD2: "No", MT1: "Yes" })]).first_tasks).toEqual(["T-LD2"]);
    expect(run([person("A", { LD1: "No", LD2: "No", MT1: "Yes" })]).first_tasks).toEqual(["T-LD1", "T-LD2"]);
  });

  it("shows the caregiver item when anyone feels overwhelmed", () => {
    expect(run([person("A", {}), person("B", { CC3: "Yes" })]).show_caregiver_item).toBe(true);
    expect(run([person("A", {})]).show_caregiver_item).toBe(false);
  });
});

describe("side-by-side labels", () => {
  const labels = (a: Record<string, string>, b: Record<string, string>) =>
    revealLabels(family([person("A", a), person("B", b)]), sheet);

  it("has nothing to compare with one caregiver", () => {
    expect(revealLabels(family([person("A", { HM1: "Yes" })]), sheet)).toEqual({});
  });

  it("labels each kind of row", () => {
    const result = labels(
      { HM1: "Yes", HM3: "Yes", MT1: "Haven't seen", LD1: "No", MB1: "Yes", CM1: "Yes" },
      { HM1: "No", HM3: "Haven't seen", MT1: "Not sure", LD1: "No", MB1: "Yes", CM1: "Yes" },
    );
    expect(result.HM1).toBe("Talk about it");
    expect(result.HM3).toBe("Blind spot");
    expect(result.MT1).toBe("Find out");
    expect(result.LD1).toBe("Shared gap");
    expect(result.MB1).toBe("Shared gap");
    expect(result.CM1).toBe("Aligned");
  });

  it("calls a shared concern outside Legal and Money Aligned, not a Shared gap", () => {
    expect(labels({ HM1: "Yes" }, { HM1: "Yes" }).HM1).toBe("Aligned");
  });

  it("puts a disagreement ahead of a blind spot when three people answer", () => {
    const result = revealLabels(
      family([person("A", { HM1: "Yes" }), person("B", { HM1: "No" }), person("C", { HM1: "Haven't seen" })]),
      sheet,
    );
    expect(result.HM1).toBe("Talk about it");
  });

  it("treats 'drives with problems' against 'doesn't drive' as something to talk about", () => {
    expect(labels({ DL4: "Yes" }, { DL4: "Doesn't drive" }).DL4).toBe("Talk about it");
    expect(labels({ DL4: "Doesn't drive" }, { DL4: "Doesn't drive" }).DL4).toBe("Aligned");
  });

  it("compares a follow-up only when someone was asked it, and treats 'not asked' as not seen", () => {
    expect(labels({}, {}).HM5).toBeUndefined();
    expect(labels({ HM5: "Yes" }, {}).HM5).toBe("Blind spot");
    expect(labels({ HM5: "Yes" }, { HM5: "No" }).HM5).toBe("Talk about it");
    expect(labels({ HM5: "No" }, { HM5: "No" }).HM5).toBe("Aligned");
  });

  it("leaves caregiver-load questions and the loved one out of the comparison", () => {
    const result = revealLabels(
      family([person("A", { CC3: "Yes" }), person("B", { CC3: "No" }), person("Mum", { HM1: "Yes" }, "Loved one")]),
      sheet,
    );
    expect(result.CC3).toBeUndefined();
    expect(result.HM1).toBe("Aligned");
  });

  it("leaves Aligned rows out of the evaluation summary", () => {
    const result = run([person("A", { HM1: "Yes", CM1: "Yes" }), person("B", { HM1: "No", CM1: "Yes" })]);
    expect(result.labels_other_than_aligned).toEqual({ HM1: "Talk about it" });
  });
});
