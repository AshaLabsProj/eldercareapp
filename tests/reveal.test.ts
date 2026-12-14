import { describe, expect, it } from "vitest";

import { content } from "@/lib/content";
import { sampleFamilies } from "@/lib/preview/families";
import { buildReveal } from "@/lib/reveal/build";

const family = (id: string) => sampleFamilies.find((sample) => sample.id === id)!;
const rowIds = (view: ReturnType<typeof buildReveal>, key: string) =>
  view.sections.find((section) => section.label.key === key)?.rows.map((row) => row.question.id) ?? [];

describe("the side-by-side view", () => {
  it("groups the blind-spots family by label, most worth discussing first", () => {
    const view = buildReveal(family("S2"), content);
    expect(view.sections.map((section) => section.label.key)).toEqual(["Talk about it", "Blind spot", "Shared gap", "Aligned"]);
    expect(rowIds(view, "Talk about it")).toEqual(["MT1"]);
    expect(rowIds(view, "Blind spot")).toEqual(["HM1", "MT2"]);
    expect(rowIds(view, "Shared gap")).toEqual(["LD1"]);
    expect(view.total - view.aligned).toBe(4);
    expect(view.caregivers).toEqual([
      { name: "Maya", sees: "Weekly" },
      { name: "Daniel", sees: "A few times a year" },
    ]);
  });

  it("shows each person's own answer, and one merged line when they agree", () => {
    const view = buildReveal(family("S2"), content);
    const differs = view.sections[0].rows[0];
    expect(differs.same).toBe(false);
    expect(differs.answers).toEqual([
      { name: "Maya", answer: "Yes" },
      { name: "Daniel", answer: "No" },
    ]);
    const agreed = view.sections.at(-1)!.rows;
    expect(agreed.every((row) => row.same)).toBe(true);
  });

  it("only compares core questions and follow-ups somebody answered", () => {
    const view = buildReveal(family("S2"), content);
    const shown = view.sections.flatMap((section) => section.rows.map((row) => row.question));
    expect(shown.every((q) => q.pass === "Core")).toBe(true);
    expect(shown.length).toBe(view.total);
  });

  it("marks a follow-up one person never saw as not asked", () => {
    const view = buildReveal(family("S7"), content);
    const row = view.sections.flatMap((section) => section.rows).find((r) => r.question.id === "HM7")!;
    expect(row.answers).toEqual([
      { name: "Maya", answer: "No" },
      { name: "Daniel", answer: null },
    ]);
    expect(rowIds(view, "Blind spot")).toContain("HM7");
  });

  it("gives the loved one their own section and keeps them out of the comparison", () => {
    const view = buildReveal(family("S7"), content);
    expect(view.caregivers.map((person) => person.name)).toEqual(["Maya", "Daniel"]);
    expect(view.lovedOne?.name).toBe("Mum");
    expect(view.lovedOne?.rows.map((row) => row.question.id)).toEqual(["LO1", "LO4", "LO6"]);
  });

  it("has nothing to compare for a solo caregiver, but still shows what they are carrying", () => {
    const view = buildReveal(family("S5"), content);
    expect(view.sections).toEqual([]);
    expect(view.total).toBe(0);
    expect(view.load.map((row) => row.question.id)).toEqual(["CC3"]);
  });
});
