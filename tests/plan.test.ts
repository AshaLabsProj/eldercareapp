import { describe, expect, it } from "vitest";

import { content } from "@/lib/content";
import { buildPlan } from "@/lib/plan/build";
import type { Plan, PlanTask } from "@/lib/plan/build";
import { sampleFamilies } from "@/lib/preview/families";
import type { Evaluation, FamilyInput, FamilyPerson } from "@/lib/rules/types";

import scenarios from "./scenarios.json";

const family = (id: string) => sampleFamilies.find((sample) => sample.id === id)!;
const ids = (tasks: PlanTask[]) => tasks.map((item) => item.task.id);
const openIds = (plan: Plan) =>
  [...plan.today, ...plan.thisWeek, ...plan.firstTasks, ...plan.crisisKit, ...plan.focus.flatMap((g) => g.tasks), ...(plan.caregiver?.tasks ?? []), ...(plan.review ? [plan.review] : [])]
    .filter((item) => item.state === "open")
    .map((item) => item.task.id);

describe("the plan agrees with the answer key (Milestone 2 check)", () => {
  it.each(scenarios as unknown as (FamilyInput & { id: string; title: string; expected: Evaluation })[])(
    "$id shows the expected stage, urgent tasks and top three",
    (scenario) => {
      const plan = buildPlan(scenario, content);
      expect(plan.stage).toBe(scenario.expected.stage);
      expect(ids(plan.today)).toEqual(scenario.expected.today_tasks);
      expect(ids(plan.thisWeek)).toEqual(scenario.expected.this_week_tasks);

      // In a crisis the top three is on hold; it appears once things have settled.
      const full = buildPlan(scenario, content, { settled: true });
      expect(full.crisisMode).toBe(false);
      expect(full.focus.map((group) => group.name)).toEqual(scenario.expected.top3);
      expect(ids(full.firstTasks)).toEqual(scenario.expected.first_tasks);
      expect(full.caregiver !== null).toBe(scenario.expected.show_caregiver_item);
    },
  );
});

describe("pace", () => {
  it("gives a solo caregiver on a gentle pace exactly one open task (Milestone 2 check)", () => {
    const plan = buildPlan(family("S5"), content);
    expect(plan.pace).toBe("gentle");
    expect(plan.shared).toBe(false);
    expect(plan.openCount).toBe(1);
    expect(openIds(plan)).toEqual(["T-DL8"]); // the This week task comes before everything else
  });

  it("opens the next task when the open one is done or set aside", () => {
    const afterDone = buildPlan(family("S5"), content, { marks: { "T-DL8": "done" } });
    expect(openIds(afterDone)).toEqual(["T-DL6"]);
    const afterSkip = buildPlan(family("S5"), content, { marks: { "T-DL8": "done", "T-DL6": "skipped" } });
    expect(openIds(afterSkip)).toEqual(["T-CC2"]);
    expect(ids(afterSkip.skipped)).toEqual(["T-DL6"]);
  });

  it("lets a solo caregiver speed up from the plan screen", () => {
    const plan = buildPlan(family("S5"), content, { pace: "steady" });
    expect(openIds(plan)).toEqual(["T-DL8", "T-DL6", "T-CC2"]);
  });

  it("opens one task per group at a steady pace and everything in the top three when fast", () => {
    const steady = buildPlan(family("S2"), content);
    expect(steady.pace).toBe("steady");
    expect(openIds(steady)).toEqual(["T-LD1", "T-HM2", "T-MT1"]);
    const fast = buildPlan(family("S2"), content, { pace: "fast" });
    expect(openIds(fast)).toEqual(["T-LD1", "T-HM2", "T-MT1", "T-MT2"]);
  });
});

describe("what goes where", () => {
  it("puts proactive tasks in step order when getting ahead", () => {
    const plan = buildPlan(family("S1"), content);
    expect(plan.focus[0].name).toBe("Legal and documents");
    expect(ids(plan.focus[0].tasks)).toEqual(["T-LD1", "T-LD2", "T-LD5"]);
    expect(plan.focus[1].tasks).toEqual([]);
    expect(plan.firstTasks).toEqual([]);
  });

  it("leads with the signing documents when memory is changing, and takes them out of the Legal list", () => {
    const plan = buildPlan(family("S2"), content);
    expect(ids(plan.firstTasks)).toEqual(["T-LD1"]);
    const legal = plan.focus.find((group) => group.name === "Legal and documents")!;
    expect(ids(legal.tasks)).not.toContain("T-LD1");
    expect(legal.movedUp).toBe(true); // so the screen does not also call Legal "steady"
  });

  it("shows only the crisis kit in a crisis, then the full plan once settled", () => {
    const crisis = buildPlan(family("S3"), content);
    expect(crisis.crisisMode).toBe(true);
    expect(ids(crisis.crisisKit)).toEqual(["T-HM4", "T-HM2", "T-HM3", "T-LD1", "T-LD3"]);
    expect(crisis.focus).toEqual([]);
    expect(crisis.later).toEqual([]);
    expect(crisis.review).toBeNull();

    const settled = buildPlan(family("S3"), content, { settled: true });
    expect(settled.settled).toBe(true);
    expect(settled.crisisKit).toEqual([]);
    expect(settled.focus.length).toBe(3);
  });

  it("keeps a Today task open and above the plan", () => {
    const plan = buildPlan(family("S4"), content);
    expect(ids(plan.today)).toEqual(["T-MB6"]);
    expect(plan.today[0].state).toBe("open");
    expect(plan.crisisMode).toBe(true);
  });

  it("offers the outside review once each top-three group's first step is done", () => {
    expect(buildPlan(family("S1"), content).review).toBeNull();
    const plan = buildPlan(family("S1"), content, { marks: { "T-LD1": "done" } });
    expect(plan.review?.task.id).toBe("T-WP1");
    expect(plan.review?.state).toBe("open");
  });

  it("puts categories outside the top three under Later", () => {
    const plan = buildPlan(family("S6"), content);
    expect(plan.focus.map((group) => group.name)).toEqual(["Health and medications", "Memory and thinking", "Legal and documents"]);
    expect(plan.later.map((group) => group.name)).toContain("Daily living and home safety");
  });
});

describe("tailoring", () => {
  const base = family("S1");

  it("hides Medicare tasks under 65", () => {
    const people = [{ ...base.people[0], answers: { HM2: "No", MB3: "No" } }];
    const over = buildPlan({ setup: { SU6: "75 to 84" }, people }, content, { pace: "fast" });
    const under = buildPlan({ setup: { SU6: "Under 65" }, people }, content, { pace: "fast" });
    const all = (plan: Plan) => [...plan.focus, ...plan.later].flatMap((group) => ids(group.tasks));
    expect(all(over)).toEqual(expect.arrayContaining(["T-HM1", "T-MB3"]));
    expect(all(under)).not.toContain("T-HM1");
    expect(all(under)).not.toContain("T-MB3");
  });

  it("with a memory diagnosis, plans care instead of asking for a memory check, and leads with the signing documents", () => {
    const people = [{ ...base.people[0], answers: { MT2: "Yes", LD2: "No" } }];
    const plan = buildPlan({ setup: { SU7: "Memory condition or dementia; Heart condition" }, people }, content, { pace: "fast" });
    const memory = plan.focus.find((group) => group.name === "Memory and thinking")!;
    expect(ids(memory.tasks)).toContain("T-MT4");
    expect(ids(memory.tasks)).not.toContain("T-MT2");
    expect(ids(plan.firstTasks)).toEqual(["T-LD2"]);
  });

  it("shows the loved one's choice of decision-maker on the health care proxy task", () => {
    const people: FamilyPerson[] = [
      { ...base.people[0], answers: { LD1: "No" } },
      { name: "Mum", role: "Loved one", answers: { LO3: "My daughter Maya", LO6: "I decide" } },
    ];
    const plan = buildPlan({ setup: {}, people }, content);
    const proxy = plan.focus.flatMap((group) => group.tasks).find((item) => item.task.id === "T-LD1")!;
    expect(proxy.theirWords.map((words) => words.answer)).toEqual(["My daughter Maya"]);
    expect(plan.decideWithThem).toBe(true);
  });
});

describe("lanes and readiness", () => {
  it("offers lanes when the work is shared, and shows each task's owner", () => {
    const plan = buildPlan(family("S2"), content, { owners: { health: "Maya", legal: "Daniel", money: "Someone else" } });
    expect(plan.lanes).toEqual([
      { key: "health", owner: "Maya" },
      { key: "money", owner: null },
      { key: "legal", owner: "Daniel" },
      { key: "shared", owner: null },
    ]);
    expect(plan.firstTasks[0].owner).toBe("Daniel");
    expect(plan.focus[0].tasks[0].owner).toBe("Maya");
  });

  it("offers no lanes to a solo caregiver", () => {
    expect(buildPlan(family("S5"), content).lanes).toEqual([]);
  });

  it("counts what is in place, including urgent tasks", () => {
    const before = buildPlan(family("S5"), content);
    expect([before.done, before.total]).toEqual([0, 3]);
    const after = buildPlan(family("S5"), content, { marks: { "T-DL8": "done" } });
    expect([after.done, after.total]).toEqual([1, 3]);
    const daily = after.readiness.find((row) => row.name === "Daily living and home safety")!;
    expect([daily.done, daily.total]).toEqual([1, 2]);
  });
});
