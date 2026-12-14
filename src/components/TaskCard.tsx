"use client";

import type { ReactNode } from "react";

import { say } from "@/lib/content";
import type { PlanTask } from "@/lib/plan/build";

const PHONE = /(\d{3}-\d{3}-\d{4})/;

/** Text with any phone number turned into a tap-to-call link. */
function WithPhones({ text }: { text: string }) {
  return (
    <>
      {text.split(PHONE).map((part, index) =>
        PHONE.test(part) ? (
          <a key={index} href={`tel:+1${part.replace(/-/g, "")}`} className="font-bold whitespace-nowrap underline underline-offset-4">
            {part}
          </a>
        ) : (
          part
        ),
      )}
    </>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-sm font-semibold text-ink-soft">{label}</dt>
      <dd className="leading-snug">{children}</dd>
    </div>
  );
}

const chip = "rounded-full bg-mist px-3 py-1 text-sm font-semibold";

interface TaskCardProps {
  item: PlanTask;
  /** A short line above the title, such as "Do this first". */
  kicker?: string;
  decideWithThem: boolean;
  onMark: (mark: "done" | "skipped" | null) => void;
}

/** One task. Open tasks show everything needed to do them; waiting and done tasks stay small. */
export function TaskCard({ item, kicker, decideWithThem, onMark }: TaskCardProps) {
  const { task } = item;

  if (item.state === "waiting") {
    return (
      <li className="flex items-baseline justify-between gap-3 py-3">
        <span className="leading-snug">{task.do_this}</span>
        <span className="shrink-0 text-sm text-ink-soft">{task.time}</span>
      </li>
    );
  }

  if (item.state === "done") {
    return (
      <li className="flex flex-col gap-2 rounded-2xl border-2 border-line p-4">
        <p className="flex gap-2 leading-snug font-semibold">
          <span aria-hidden>✓</span>
          <span>{task.do_this}</span>
        </p>
        <p className="text-ink-soft">{say("plan.done")}</p>
        {task.who_confirms && (
          <p className="rounded-xl bg-marigold-pale px-4 py-3 leading-snug">
            {say("plan.confirm")} <WithPhones text={task.who_confirms} />
            {task.ask_them && <span className="mt-1 block text-ink-soft">“{task.ask_them}”</span>}
          </p>
        )}
        <button type="button" className="self-start py-1 text-sm font-semibold text-ink-soft underline underline-offset-4" onClick={() => onMark(null)}>
          Not done after all
        </button>
      </li>
    );
  }

  return (
    <li className="flex flex-col gap-4 rounded-2xl bg-paper p-4">
      <div className="flex flex-col gap-2">
        {kicker && (
          <p className="flex items-center gap-2 text-sm font-bold">
            <span aria-hidden className="size-2.5 rounded-full bg-marigold" />
            {kicker}
          </p>
        )}
        <h3 className="text-xl leading-snug font-bold">{task.do_this}</h3>
        <p className="flex flex-wrap gap-2">
          <span className={chip}>{task.time}</span>
          <span className={chip}>Cost: {task.cost}</span>
          {item.owner && <span className={chip}>{item.owner}</span>}
        </p>
      </div>

      {(decideWithThem || item.theirWords.length > 0) && (
        <div className="flex flex-col gap-2 rounded-xl bg-marigold-pale px-4 py-3">
          {item.theirWords.map((words) => (
            <p key={words.question.id} className="leading-snug">
              <span className="block text-sm font-semibold text-ink-soft">{say("plan.their_words")}</span>
              <span className="block text-sm text-ink-soft">{words.question.question}</span>
              <span className="font-bold">{words.answer}</span>
            </p>
          ))}
          {decideWithThem && <p className="leading-snug">{say("plan.with_them")}</p>}
        </div>
      )}

      <dl className="flex flex-col gap-3">
        {task.with_loved_one && <Fact label="With your loved one">{task.with_loved_one}</Fact>}
        {task.who_confirms && (
          <Fact label="Who confirms it">
            <WithPhones text={task.who_confirms} />
          </Fact>
        )}
        {task.ask_them && <Fact label="Ask them">“{task.ask_them}”</Fact>}
        {task.document && <Fact label="Have ready">{task.document}</Fact>}
        <Fact label="Source">
          {task.link ? (
            <a href={task.link} className="underline underline-offset-4" rel="noreferrer" target="_blank">
              {task.where_to_go}
            </a>
          ) : (
            task.where_to_go
          )}
        </Fact>
      </dl>

      <div className="flex flex-col gap-1">
        <button type="button" className="rounded-2xl bg-marigold px-5 py-3.5 text-lg font-bold active:translate-y-px" onClick={() => onMark("done")}>
          Done
        </button>
        <button type="button" className="py-2 text-base font-semibold text-ink-soft underline underline-offset-4" onClick={() => onMark("skipped")}>
          Set aside for now
        </button>
      </div>
    </li>
  );
}
