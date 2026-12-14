import { describe, expect, it } from "vitest";

import { answersThatCount, firstUnanswered, questionsToAsk, startsFollowUps } from "@/lib/assessment/flow";
import { content } from "@/lib/content";

const { questions } = content;
const ids = (answers: Record<string, string>, role: "lead" | "caregiver" = "lead") =>
  questionsToAsk(questions, answers, role).map((q) => q.id);

describe("which questions a caregiver is asked", () => {
  it("starts with core questions only", () => {
    const asked = questionsToAsk(questions, {}, "lead");
    expect(asked.every((q) => q.pass === "Core")).toBe(true);
    expect(asked.length).toBe(questions.filter((q) => q.pass === "Core" && q.who_answers !== "Loved one").length);
  });

  it("never asks a caregiver the loved one's questions", () => {
    expect(questionsToAsk(questions, {}, "lead").some((q) => q.who_answers === "Loved one")).toBe(false);
  });

  it("asks lead-only setup questions of the lead and nobody else", () => {
    const leadOnly = questions.filter((q) => q.who_answers === "Lead only").map((q) => q.id);
    expect(leadOnly.length).toBeGreaterThan(0);
    expect(ids({}, "lead")).toEqual(expect.arrayContaining(leadOnly));
    expect(ids({}, "caregiver").some((id) => leadOnly.includes(id))).toBe(false);
  });

  it("adds a category's follow-ups, right after its core questions, once a core answer raises a concern", () => {
    const core = questions.find((q) => q.id === "HM1")!;
    const followUps = questions.filter((q) => q.id.startsWith("HM") && q.pass === "Follow-up").map((q) => q.id);
    const before = ids({});
    const after = ids({ HM1: core.concern_answer });

    expect(before.some((id) => followUps.includes(id))).toBe(false);
    expect(after).toEqual(expect.arrayContaining(followUps));
    expect(after.length).toBe(before.length + followUps.length);

    const lastCore = Math.max(...questions.filter((q) => q.id.startsWith("HM") && q.pass === "Core").map((q) => after.indexOf(q.id)));
    expect(after.indexOf(followUps[0])).toBe(lastCore + 1);
    expect(startsFollowUps(questionsToAsk(questions, { HM1: core.concern_answer }, "lead"), lastCore + 1)).toBe(true);
  });

  it("does not add follow-ups for Haven't seen, or for another category's concern", () => {
    expect(ids({ HM1: "Haven't seen" })).toEqual(ids({}));
    const withMemory = ids({ MT1: "Yes" });
    expect(withMemory.some((id) => id.startsWith("HM") && !ids({}).includes(id))).toBe(false);
  });

  it("drops follow-up answers once the concern that raised them is changed back", () => {
    const kept = answersThatCount(questions, { HM1: "Yes", HM5: "Yes" }, "lead");
    expect(kept).toEqual({ HM1: "Yes", HM5: "Yes" });
    const dropped = answersThatCount(questions, { HM1: "No", HM5: "Yes" }, "lead");
    expect(dropped).toEqual({ HM1: "No" });
  });

  it("finds the first question still to answer", () => {
    const asked = questionsToAsk(questions, {}, "lead");
    expect(firstUnanswered(asked, {})).toBe(0);
    expect(firstUnanswered(asked, { [asked[0].id]: "x", [asked[1].id]: "y" })).toBe(2);
    expect(firstUnanswered(asked, Object.fromEntries(asked.map((q) => [q.id, "x"])))).toBe(-1);
  });
});
