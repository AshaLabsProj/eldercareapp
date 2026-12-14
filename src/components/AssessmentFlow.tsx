"use client";

import Link from "next/link";
import { useState } from "react";

import {
  ANSWER_SEPARATOR,
  answersThatCount,
  firstUnanswered,
  questionsToAsk,
  startsFollowUps,
} from "@/lib/assessment/flow";
import type { Answers } from "@/lib/assessment/flow";
import { content, say } from "@/lib/content";
import type { Question } from "@/lib/content";
import { clearPreviewAnswers, updatePreview, usePreview } from "@/lib/preview/store";
import { categoryCode } from "@/lib/rules/engine";

type Step = "intro" | "questions" | "done";

const primaryButton =
  "rounded-2xl bg-marigold px-5 py-4 text-center text-lg font-bold text-ink active:translate-y-px disabled:opacity-40";
const quietButton = "rounded-xl px-2 py-3 text-base font-semibold text-ink-soft underline underline-offset-4";

/** PREVIEW ONLY: one caregiver answers the questions. Answers stay in this browser tab. */
export function AssessmentFlow() {
  const preview = usePreview();
  const [step, setStep] = useState<Step>("intro");
  const [index, setIndex] = useState(0);

  const answers = preview.answers;
  const toAsk = questionsToAsk(content.questions, answers, "lead");
  const hasStarted = Object.keys(answers).length > 0;

  function begin() {
    const next = firstUnanswered(toAsk, answers);
    setIndex(next === -1 ? 0 : next);
    setStep("questions");
  }

  function startOver() {
    clearPreviewAnswers();
    setIndex(0);
    setStep("questions");
  }

  function record(question: Question, answer: string, thenAdvance: boolean) {
    const updated: Answers = { ...answers, [question.id]: answer };
    const stillAsked = questionsToAsk(content.questions, updated, "lead");
    const last = index >= stillAsked.length - 1;
    const finished = thenAdvance && last;
    updatePreview({
      answers: answersThatCount(content.questions, updated, "lead"),
      submitted: finished,
      ...(finished ? { family: "mine" } : {}),
    });
    if (!thenAdvance) return;
    if (last) setStep("done");
    else setIndex(index + 1);
  }

  if (!preview.ready) return <div className="min-h-[60dvh]" aria-busy="true" />;

  if (step === "intro") {
    return (
      <div className="flex flex-1 flex-col gap-6 pt-6">
        <h1 className="text-3xl leading-tight font-bold">{say("assessment.intro.title")}</h1>
        <p className="text-lg leading-relaxed">{say("assessment.intro.body")}</p>
        <p className="rounded-xl bg-paper px-4 py-3">{say("assessment.intro.private")}</p>
        <div className="mt-auto flex flex-col gap-2 pb-6">
          <button type="button" className={primaryButton} onClick={begin}>
            {hasStarted && !preview.submitted ? "Carry on where you left off" : "Start"}
          </button>
          {hasStarted && (
            <button type="button" className={quietButton} onClick={startOver}>
              Start again from the beginning
            </button>
          )}
          <p className="pt-2 text-sm text-ink-soft">{say("preview.notice")}</p>
        </div>
      </div>
    );
  }

  if (step === "done") {
    return (
      <div className="flex flex-1 flex-col gap-6 pt-6">
        <h1 className="text-3xl leading-tight font-bold">{say("assessment.done.title")}</h1>
        <p className="text-lg leading-relaxed">{say("assessment.done.body")}</p>
        <div className="mt-auto flex flex-col gap-2 pb-6">
          <Link href="/reveal" className={primaryButton}>
            See your answers beside a sample sibling
          </Link>
          <button type="button" className={quietButton} onClick={() => { setIndex(Math.max(0, toAsk.length - 1)); setStep("questions"); }}>
            Go back and change an answer
          </button>
        </div>
      </div>
    );
  }

  const question = toAsk[Math.min(index, toAsk.length - 1)];
  const current = answers[question.id] ?? "";
  const several = question.answer_type !== "One";
  const chosen = current ? current.split(ANSWER_SEPARATOR) : [];
  const limit = question.answer_type === "Up to 3" ? 3 : Infinity;

  // One segment per category, filled by how much of it has been answered.
  const categories = [...new Set(toAsk.map((q) => categoryCode(q.id)))].map((code) => {
    const inCategory = toAsk.filter((q) => categoryCode(q.id) === code);
    return { code, done: inCategory.filter((q) => answers[q.id]).length / inCategory.length };
  });

  function toggle(option: string) {
    const next = chosen.includes(option)
      ? chosen.filter((value) => value !== option)
      : chosen.length < limit
        ? [...chosen, option]
        : chosen;
    record(question, next.join(ANSWER_SEPARATOR), false);
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex gap-1" role="img" aria-label={`Question ${index + 1} of ${toAsk.length}`}>
          {categories.map((category) => (
            <span key={category.code} className="h-1.5 flex-1 overflow-hidden rounded-full bg-mist-deep">
              <span className="block h-full rounded-full bg-ink" style={{ width: `${category.done * 100}%` }} />
            </span>
          ))}
        </div>
        <p className="text-sm font-semibold text-ink-soft">{question.category}</p>
      </div>

      <div className="flex flex-col gap-3">
        {startsFollowUps(toAsk, index) && (
          <p className="rounded-xl bg-marigold-pale px-4 py-3">{say("assessment.followup")}</p>
        )}
        <h1 className="text-2xl leading-snug font-bold">{question.question}</h1>
        <p className="text-ink-soft">{question.why_we_ask}</p>
      </div>

      <div className="mt-auto flex flex-col gap-2" role={several ? "group" : "radiogroup"} aria-label={question.question}>
        {question.answer_options.map((option) => {
          const selected = several ? chosen.includes(option) : current === option;
          return (
            <button
              key={option}
              type="button"
              role={several ? "checkbox" : "radio"}
              aria-checked={selected}
              onClick={() => (several ? toggle(option) : record(question, option, true))}
              className={`min-h-14 rounded-2xl border-2 px-4 py-3 text-left text-lg font-semibold active:translate-y-px ${
                selected ? "border-ink bg-ink text-paper" : "border-line bg-paper"
              }`}
            >
              {option}
            </button>
          );
        })}
        {several && (
          <button
            type="button"
            className={`${primaryButton} mt-2`}
            disabled={chosen.length === 0}
            onClick={() => record(question, current, true)}
          >
            Continue
          </button>
        )}
      </div>

      <div className="pb-4">
        <button
          type="button"
          className={quietButton}
          onClick={() => (index === 0 ? setStep("intro") : setIndex(index - 1))}
        >
          Back
        </button>
      </div>
    </div>
  );
}
