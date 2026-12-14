import { describe, expect, it } from "vitest";

import { content } from "@/lib/content";
import { evaluate } from "@/lib/rules/engine";
import type { Evaluation, FamilyInput } from "@/lib/rules/types";

import scenarios from "./scenarios.json";

interface Scenario extends FamilyInput {
  id: string;
  title: string;
  expected: Evaluation;
}

// The answer key: example families and what the rules must conclude for each.
// Expected results are produced by scripts/reference_scoring.py. Do not edit them by hand.
describe("example families (the answer key)", () => {
  it.each(scenarios as unknown as Scenario[])("$id $title", (scenario) => {
    expect(evaluate(scenario, content)).toEqual(scenario.expected);
  });
});
