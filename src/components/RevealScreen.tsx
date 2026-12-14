import { say } from "@/lib/content";
import type { RevealView } from "@/lib/reveal/build";

import { Voices, voiceStyle } from "./Voices";

/** The side-by-side view for one family. It only draws what buildReveal worked out. */
export function RevealScreen({ view }: { view: RevealView }) {
  const aligned = view.sections.find((section) => section.label.key === "Aligned");
  const toDiscuss = view.sections.filter((section) => section.label.key !== "Aligned");

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <h1 className="text-3xl leading-tight font-bold">{say("reveal.title")}</h1>
        <ul className="flex flex-wrap gap-x-6 gap-y-3">
          {view.caregivers.map((person, index) => (
            <li key={person.name} className="flex items-start gap-2">
              <span aria-hidden className={`mt-1.5 size-3 rounded-full ${voiceStyle(index).dot}`} />
              <span>
                <span className="block font-semibold">{person.name}</span>
                {person.sees && (
                  <span className="block text-sm text-ink-soft">{say("reveal.sees", { frequency: person.sees })}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
        {view.total === 0 ? (
          <p className="text-ink-soft">{say("reveal.one_person")}</p>
        ) : view.aligned === view.total ? (
          <p className="text-lg">{say("reveal.summary.all", { total: view.total })}</p>
        ) : (
          <p className="text-lg">
            {say("reveal.summary", { aligned: view.aligned, total: view.total })}{" "}
            <span className="text-ink-soft">{say("reveal.summary.rest")}</span>
          </p>
        )}
      </section>

      {toDiscuss.map((section) => (
        <section key={section.label.key} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold">
              {section.label.shown_as} <span className="font-normal text-ink-soft">({section.rows.length})</span>
            </h2>
            <p className="text-ink-soft">{section.label.meaning}</p>
          </div>
          {section.label.prompt && (
            <p className="rounded-xl border-l-4 border-marigold bg-marigold-pale px-4 py-3">{section.label.prompt}</p>
          )}
          <ul className="flex flex-col gap-3">
            {section.rows.map((row) => (
              <li key={row.question.id} className="flex flex-col gap-3 rounded-2xl bg-paper p-4">
                <p className="leading-snug font-medium">{row.question.question}</p>
                <Voices answers={row.answers} same={row.same} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      {aligned && (
        <details className="group rounded-2xl bg-paper">
          <summary className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-4 text-xl font-bold">
            <span>
              {aligned.label.shown_as} <span className="font-normal text-ink-soft">({aligned.rows.length})</span>
            </span>
            <span aria-hidden className="text-ink-soft transition-transform group-open:rotate-180">
              ⌄
            </span>
          </summary>
          <div className="flex flex-col gap-1 px-4 pb-4">
            <p className="pb-2 text-ink-soft">{aligned.label.meaning}</p>
            <ul className="divide-y divide-line">
              {aligned.rows.map((row) => (
                <li key={row.question.id} className="flex flex-col gap-1 py-3">
                  <span className="leading-snug">{row.question.question}</span>
                  <span className="text-sm font-semibold text-ink-soft">
                    {say("reveal.everyone", { answer: row.answers[0].answer ?? "" })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </details>
      )}

      {view.load.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold">{say("reveal.load.title")}</h2>
            <p className="text-ink-soft">{say("reveal.load.body")}</p>
          </div>
          <ul className="flex flex-col gap-3">
            {view.load.map((row) => (
              <li key={row.question.id} className="flex flex-col gap-3 rounded-2xl bg-paper p-4">
                <p className="leading-snug font-medium">{row.question.question}</p>
                <Voices answers={row.answers} same={false} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {view.lovedOne && (
        <section className="flex flex-col gap-3 rounded-2xl bg-marigold-pale p-5">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold">{say("reveal.loved_one.title")}</h2>
            <p className="font-semibold">{view.lovedOne.name}</p>
            <p className="text-ink-soft">{say("reveal.loved_one.body")}</p>
          </div>
          <dl className="flex flex-col gap-4">
            {view.lovedOne.rows.map((row) => (
              <div key={row.question.id} className="flex flex-col gap-1">
                <dt className="text-sm leading-snug text-ink-soft">{row.question.question}</dt>
                <dd className="text-lg leading-snug font-semibold">{row.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
