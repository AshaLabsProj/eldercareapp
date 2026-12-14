import { say } from "@/lib/content";
import type { Summary } from "@/lib/summary/build";

const heading = "border-b border-line pb-1 text-lg font-bold print:text-base";

/** The visit summary as one plain sheet. Built to print on one or two pages. */
export function SummaryScreen({ summary, date }: { summary: Summary; date: string }) {
  return (
    <article className="flex flex-col gap-6 rounded-2xl bg-paper p-5 print:gap-4 print:rounded-none print:p-0">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl leading-tight font-bold">{say("summary.title")}</h1>
        <p className="text-sm text-ink-soft">{date}</p>
        <p className="leading-snug text-ink-soft">{say("summary.intro")}</p>
      </header>

      <section className="flex flex-col gap-2">
        <h2 className={heading}>{say("summary.who.title")}</h2>
        <ul className="flex flex-col gap-0.5">
          {summary.contributors.map((person) => (
            <li key={person.name}>
              <span className="font-semibold">{person.name}</span>
              {person.sees && <span className="text-ink-soft"> ({say("reveal.sees", { frequency: person.sees })})</span>}
            </li>
          ))}
        </ul>
      </section>

      {summary.background.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className={heading}>{say("summary.context.title")}</h2>
          <dl className="flex flex-col gap-1.5">
            {summary.background.map((entry) => (
              <div key={entry.question.id} className="leading-snug">
                <dt className="inline text-ink-soft">{entry.question.question} </dt>
                <dd className="inline font-semibold">{entry.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className={heading}>{say("summary.seen.title")}</h2>
        {summary.sections.length === 0 && <p className="text-ink-soft">{say("summary.seen.none")}</p>}
        {/* On paper the observations run in two columns, so even a long list stays within two pages. */}
        <div className="flex flex-col gap-3 print:block print:columns-2 print:gap-8">
        {summary.sections.map((section) => (
          <div key={section.name} className="flex flex-col gap-1.5 print:mb-3">
            <h3 className="font-bold break-after-avoid">{section.name}</h3>
            <ul className="flex flex-col gap-2">
              {section.rows.map((row) => (
                <li key={row.question.id} className="break-inside-avoid leading-snug">
                  <span className="block">{row.question.question}</span>
                  <span className="block font-semibold">
                    {row.answers.map((voice) => (
                      <span key={voice.name} className="mr-4 inline-block">
                        {voice.name}: {voice.answer ?? say("reveal.not_asked")}
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        </div>
      </section>

      {summary.questions.length > 0 && (
        <section className="flex flex-col gap-2 break-inside-avoid">
          <h2 className={heading}>{say("summary.questions.title")}</h2>
          <ol className="flex list-decimal flex-col gap-1.5 pl-6">
            {summary.questions.map((question) => (
              <li key={question} className="leading-snug">
                {question}
              </li>
            ))}
          </ol>
        </section>
      )}

      {summary.lovedOne && (
        <section className="flex flex-col gap-2 break-inside-avoid">
          <h2 className={heading}>
            {say("summary.their_words.title")}: {summary.lovedOne.name}
          </h2>
          <dl className="flex flex-col gap-1.5">
            {summary.lovedOne.rows.map((row) => (
              <div key={row.question.id} className="leading-snug">
                <dt className="text-ink-soft">{row.question.question}</dt>
                <dd className="font-semibold">{row.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <footer className="border-t border-line pt-2 text-sm text-ink-soft">{say("summary.footer")}</footer>
    </article>
  );
}
