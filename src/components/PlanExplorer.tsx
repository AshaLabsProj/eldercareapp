"use client";

import { useMemo } from "react";

import { content } from "@/lib/content";
import { buildPlan } from "@/lib/plan/build";
import { updatePlanPreview } from "@/lib/preview/store";
import { usePreviewFamily } from "@/lib/preview/useFamily";
import { WHO } from "@/lib/assessment/flow";
import { RULES } from "@/lib/rules/config";

import { FamilyPicker } from "./FamilyPicker";
import { PlanScreen } from "./PlanScreen";

/** PREVIEW ONLY: the plan for a sample family, or for your own preview answers. */
export function PlanExplorer() {
  const { id, family, options, choose, preview } = usePreviewFamily();
  const choices = useMemo(() => preview.plans[id] ?? {}, [preview.plans, id]);
  const plan = useMemo(() => buildPlan(family, content, choices), [family, choices]);

  // What matters most to the loved one stays in view at the top of the plan (rule R27).
  const lovedOnePerson = family.people.find((person) => person.role === RULES.lovedOneRole);
  const firstLovedOneQuestion = content.questions.find((q) => q.who_answers === WHO.lovedOne);
  const words = firstLovedOneQuestion && lovedOnePerson?.answers[firstLovedOneQuestion.id];

  if (!preview.ready) return <div className="min-h-[60dvh]" aria-busy="true" />;

  return (
    <div className="flex flex-col gap-8">
      <FamilyPicker id={id} options={options} onChoose={choose} />
      <PlanScreen
        plan={plan}
        lovedOne={lovedOnePerson && words ? { name: lovedOnePerson.name, words } : null}
        confidence={choices.confidence}
        marks={choices.marks ?? {}}
        onChange={(change) => updatePlanPreview(id, change)}
      />
    </div>
  );
}
