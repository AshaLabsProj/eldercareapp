"use client";

import type { ReactNode } from "react";

import { content, say } from "@/lib/content";
import type { WordingKey } from "@/lib/content";
import type { LaneKey, Pace, Plan, PlanGroup, PlanTask, TaskMark } from "@/lib/plan/build";
import type { PlanPreview } from "@/lib/preview/store";
import { RULES } from "@/lib/rules/config";
import type { Stage } from "@/lib/rules/types";

import { TaskCard } from "./TaskCard";

const STAGE_WORDING: Record<Stage, { name: WordingKey; body: WordingKey }> = {
  "Getting ahead": { name: "stage.getting_ahead.name", body: "stage.getting_ahead.body" },
  "Things are changing": { name: "stage.changing.name", body: "stage.changing.body" },
  "In a crisis": { name: "stage.crisis.name", body: "stage.crisis.body" },
};
const LANE_WORDING: Record<LaneKey, WordingKey> = {
  health: "plan.lane.health",
  money: "plan.lane.money",
  legal: "plan.lane.legal",
  shared: "plan.lane.shared",
};
const PACES: Pace[] = ["gentle", "steady", "fast"];

interface PlanScreenProps {
  plan: Plan;
  lovedOne: { name: string; words: string } | null;
  confidence: number | undefined;
  onChange: (change: Partial<PlanPreview>) => void;
  marks: Record<string, TaskMark>;
}

function Section({ title, body, children }: { title: string; body?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl leading-tight font-bold">{title}</h2>
        {body && <p className="text-ink-soft">{body}</p>}
      </div>
      {children}
    </section>
  );
}

/** The plan for one family. It only draws what buildPlan worked out. */
export function PlanScreen({ plan, lovedOne, confidence, onChange, marks }: PlanScreenProps) {
  const mark = (taskId: string) => (value: TaskMark | null) => {
    const next = { ...marks };
    if (value) next[taskId] = value;
    else delete next[taskId];
    onChange({ marks: next });
  };

  /** Open and done tasks as cards, then the waiting ones as a short list. */
  const tasks = (items: PlanTask[], firstKicker?: string) => {
    const cards = items.filter((item) => item.state !== "waiting");
    const waiting = items.filter((item) => item.state === "waiting");
    const firstOpen = items.find((item) => item.state === "open");
    return (
      <>
        {cards.length > 0 && (
          <ul className="flex flex-col gap-3">
            {cards.map((item) => (
              <TaskCard
                key={item.task.id}
                item={item}
                kicker={item === firstOpen ? firstKicker : undefined}
                decideWithThem={plan.decideWithThem}
                onMark={mark(item.task.id)}
              />
            ))}
          </ul>
        )}
        {waiting.length > 0 && (
          <div className="rounded-2xl border border-line px-4 py-2">
            <p className="pt-2 text-sm font-semibold text-ink-soft">{say("plan.next")}</p>
            <ul className="divide-y divide-line">
              {waiting.map((item) => (
                <TaskCard key={item.task.id} item={item} decideWithThem={plan.decideWithThem} onMark={mark(item.task.id)} />
              ))}
            </ul>
          </div>
        )}
      </>
    );
  };

  const group = (g: PlanGroup) =>
    // A category whose only tasks are already shown under "Before the rest" is not repeated as "steady".
    g.movedUp ? null : (
    <Section key={g.code} title={g.name}>
      {g.tasks.length === 0 ? <p className="rounded-2xl border border-line px-4 py-3 text-ink-soft">{say("plan.steady")}</p> : tasks(g.tasks, say("plan.first"))}
    </Section>
    );

  const stage = STAGE_WORDING[plan.stage];
  const paceOptions = content.questions.find((q) => q.id === RULES.pace.question)?.answer_options ?? [];
  const laterCount = plan.later.reduce((sum, g) => sum + g.tasks.length, 0);

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl leading-tight font-bold">{say("plan.title")}</h1>
        <p className="text-lg leading-relaxed">
          <span className="font-bold">{say(stage.name)}.</span> {say(stage.body)}
        </p>
        {plan.settled && <p className="rounded-xl bg-paper px-4 py-3">{say("plan.crisis.settled_note")}</p>}
        {lovedOne && (
          <p className="rounded-xl bg-marigold-pale px-4 py-3 leading-snug">
            <span className="block text-sm font-semibold text-ink-soft">
              {say("plan.their_words")}: {lovedOne.name}
            </span>
            <span className="font-bold">{lovedOne.words}</span>
          </p>
        )}
      </header>

      {plan.today.length > 0 && (
        <Section title={say("plan.today.title")} body={say("plan.today.body")}>
          {tasks(plan.today)}
        </Section>
      )}
      {plan.thisWeek.length > 0 && (
        <Section title={say("plan.this_week.title")} body={say("plan.this_week.body")}>
          {tasks(plan.thisWeek)}
        </Section>
      )}

      {plan.crisisMode ? (
        <>
          <Section title={say("plan.crisis.kit.title")}>{tasks(plan.crisisKit, say("plan.first"))}</Section>
          <div className="flex flex-col gap-3 rounded-2xl border border-line p-4">
            <p>{say("plan.crisis.hold")}</p>
            <button type="button" className="rounded-2xl border-2 border-ink px-5 py-3.5 text-lg font-bold active:translate-y-px" onClick={() => onChange({ settled: true })}>
              {say("plan.crisis.settled")}
            </button>
          </div>
        </>
      ) : (
        <>
          {plan.firstTasks.length > 0 && (
            <Section title={say("plan.first_tasks.title")} body={say("plan.first_tasks.body")}>
              {tasks(plan.firstTasks, say("plan.first"))}
            </Section>
          )}
          {plan.focus.map(group)}
          {plan.caregiver && (
            <Section title={say("plan.caregiver.title")} body={say("plan.caregiver.body")}>
              {plan.caregiver.tasks.length > 0 && tasks(plan.caregiver.tasks)}
            </Section>
          )}
          {plan.review && <Section title={say("plan.review.title")}>{tasks([plan.review])}</Section>}

          {laterCount > 0 && (
            <details className="group rounded-2xl bg-paper">
              <summary className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-4 text-xl font-bold">
                <span>
                  {say("plan.later.title")} <span className="font-normal text-ink-soft">({laterCount})</span>
                </span>
                <span aria-hidden className="text-ink-soft transition-transform group-open:rotate-180">
                  ⌄
                </span>
              </summary>
              <div className="flex flex-col gap-4 px-4 pb-4">
                <p className="text-ink-soft">{say("plan.later.body")}</p>
                {plan.later.map((g) => (
                  <div key={g.code}>
                    <h3 className="font-bold">{g.name}</h3>
                    <ul className="divide-y divide-line">
                      {g.tasks.map((item) => (
                        <li key={item.task.id} className="flex items-baseline justify-between gap-3 py-3">
                          <span className="leading-snug">
                            {item.state === "done" && <span aria-hidden>✓ </span>}
                            {item.task.do_this}
                          </span>
                          <span className="shrink-0 text-sm text-ink-soft">{item.task.time}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </details>
          )}
        </>
      )}

      {plan.skipped.length > 0 && (
        <Section title={say("plan.skipped.title")}>
          <ul className="divide-y divide-line rounded-2xl border border-line px-4">
            {plan.skipped.map((item) => (
              <li key={item.task.id} className="flex flex-col gap-1 py-3">
                <span className="leading-snug">{item.task.do_this}</span>
                <button type="button" className="self-start py-1 text-sm font-semibold underline underline-offset-4" onClick={() => mark(item.task.id)(null)}>
                  Bring it back
                </button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {!plan.crisisMode && plan.total > 0 && (
        <Section title={say("plan.readiness.title")} body={say("plan.readiness.summary", { done: plan.done, total: plan.total })}>
          <ul className="flex flex-col gap-4 rounded-2xl bg-paper p-4">
            {plan.readiness.map((row) => (
              <li key={row.code} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="leading-snug font-semibold">{row.name}</span>
                  <span className="shrink-0 text-sm text-ink-soft">
                    {row.total === 0 ? say("plan.readiness.none") : say("plan.readiness.category", { done: row.done, total: row.total })}
                  </span>
                </div>
                {row.total > 0 && (
                  <div className="flex gap-1" aria-hidden>
                    {Array.from({ length: row.total }, (_, index) => (
                      <span key={index} className={`h-2 flex-1 rounded-full ${index < row.done ? "bg-ink" : "bg-mist-deep"}`} />
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title={say("plan.pace.title")} body={say("plan.pace.body")}>
        <div role="radiogroup" aria-label={say("plan.pace.title")} className="flex flex-col gap-2">
          {PACES.map((pace) => {
            const label = paceOptions.find((option) => option.startsWith(RULES.pace[pace])) ?? RULES.pace[pace];
            const selected = plan.pace === pace;
            return (
              <button
                key={pace}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChange({ pace })}
                className={`rounded-2xl border-2 px-4 py-3 text-left font-semibold active:translate-y-px ${selected ? "border-ink bg-ink text-paper" : "border-line bg-paper"}`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </Section>

      {plan.lanes.length > 0 && (
        <Section title={say("plan.lanes.title")} body={say("plan.lanes.body")}>
          <ul className="flex flex-col gap-3 rounded-2xl bg-paper p-4">
            {plan.lanes.map((lane) => (
              <li key={lane.key} className="flex flex-col gap-1">
                <label htmlFor={`lane-${lane.key}`} className="font-semibold">
                  {say(LANE_WORDING[lane.key])}
                </label>
                {lane.key === "shared" ? (
                  <span className="text-sm text-ink-soft">{plan.caregiverNames.join(", ")}</span>
                ) : (
                  <select
                    id={`lane-${lane.key}`}
                    value={lane.owner ?? ""}
                    onChange={(event) => onChange({ owners: { ...Object.fromEntries(plan.lanes.map((l) => [l.key, l.owner ?? undefined])), [lane.key]: event.target.value || undefined } })}
                    className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-base"
                  >
                    <option value="">{say("plan.lane.unassigned")}</option>
                    {plan.caregiverNames.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title={say("plan.confidence.question")} body={confidence === undefined ? say("plan.confidence.scale") : undefined}>
        <div role="radiogroup" aria-label={say("plan.confidence.question")} className="grid grid-cols-6 gap-1.5">
          {Array.from({ length: 11 }, (_, score) => (
            <button
              key={score}
              type="button"
              role="radio"
              aria-checked={confidence === score}
              onClick={() => onChange({ confidence: score })}
              className={`min-h-12 rounded-xl border-2 text-lg font-bold active:translate-y-px ${confidence === score ? "border-ink bg-ink text-paper" : "border-line bg-paper"}`}
            >
              {score}
            </button>
          ))}
        </div>
        {confidence !== undefined && <p className="text-ink-soft">{say("plan.confidence.thanks")}</p>}
      </Section>

      <p className="text-sm text-ink-soft">{say("plan.recheck")}</p>
    </div>
  );
}
