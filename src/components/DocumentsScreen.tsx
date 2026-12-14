"use client";

import { useState } from "react";

import { say } from "@/lib/content";
import { hasSensitiveNumber } from "@/lib/documents/build";
import type { DocumentNote, DocumentRow, DocumentsView } from "@/lib/documents/build";

function DocumentCard({ row, onChange }: { row: DocumentRow; onChange: (change: DocumentNote) => void }) {
  // What is typed stays on screen, but it is only kept if it holds no ID, account or phone number.
  const [typed, setTyped] = useState(row.location);
  const blocked = hasSensitiveNumber(typed);
  const fieldId = `where-${row.item.document.replace(/\W+/g, "-")}`;
  const has = row.status !== null && row.item.status_options.indexOf(row.status) < 2;

  return (
    <li className={`flex flex-col gap-3 rounded-2xl p-4 ${row.located ? "border-2 border-line" : "bg-paper"}`}>
      <div className="flex flex-col gap-1">
        <h3 className="text-lg leading-snug font-bold">
          {row.located && <span aria-hidden>✓ </span>}
          {row.item.document}
        </h3>
        <p className="leading-snug text-ink-soft">{row.item.why_it_matters}</p>
      </div>

      <div role="radiogroup" aria-label={row.item.document} className="grid grid-cols-2 gap-1.5">
        {row.item.status_options.map((option) => {
          const selected = row.status === option;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange({ status: option })}
              className={`min-h-12 rounded-xl border-2 px-3 py-2 text-left text-sm leading-tight font-semibold active:translate-y-px ${
                selected ? "border-ink bg-ink text-paper" : "border-line bg-paper"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>

      {has && (
        <div className="flex flex-col gap-1">
          <label htmlFor={fieldId} className="text-sm font-semibold">
            Where it is kept
          </label>
          <input
            id={fieldId}
            type="text"
            value={typed}
            autoComplete="off"
            aria-describedby={blocked ? `${fieldId}-note` : undefined}
            aria-invalid={blocked}
            onChange={(event) => {
              setTyped(event.target.value);
              if (!hasSensitiveNumber(event.target.value)) onChange({ location: event.target.value });
            }}
            className={`w-full rounded-xl border-2 bg-paper px-3 py-2.5 text-base ${blocked ? "border-voice-3" : "border-line"}`}
          />
          {blocked && (
            <p id={`${fieldId}-note`} className="rounded-xl bg-marigold-pale px-3 py-2 text-sm leading-snug">
              {say("documents.no_numbers")}
            </p>
          )}
        </div>
      )}

      {!row.located && row.task && (
        <p className="text-sm leading-snug text-ink-soft">
          <span className="font-semibold">Next step:</span> {row.task.do_this}. <span className="font-semibold">Who helps:</span>{" "}
          {row.item.who_helps}.
        </p>
      )}
    </li>
  );
}

/** The document locator for one family. Places only: the app never holds a document or what it says. */
export function DocumentsScreen({
  view,
  familyId,
  onChange,
}: {
  view: DocumentsView;
  familyId: string;
  onChange: (document: string, change: DocumentNote) => void;
}) {
  const list = (rows: DocumentRow[]) => (
    <ul className="flex flex-col gap-3">
      {rows.map((row) => (
        <DocumentCard key={`${familyId}-${row.item.document}`} row={row} onChange={(change) => onChange(row.item.document, change)} />
      ))}
    </ul>
  );

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl leading-tight font-bold">{say("documents.title")}</h1>
        <p className="text-lg leading-relaxed">{say("documents.body")}</p>
        <div className="flex flex-col gap-2">
          <p className="font-semibold">
            {view.known === view.total ? say("documents.all_found") : say("documents.progress", { known: view.known, total: view.total })}
          </p>
          <div className="flex gap-0.5" aria-hidden>
            {Array.from({ length: view.total }, (_, index) => (
              <span key={index} className={`h-2 flex-1 rounded-full ${index < view.known ? "bg-ink" : "bg-mist-deep"}`} />
            ))}
          </div>
        </div>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-2xl leading-tight font-bold">{say("documents.kit.title")}</h2>
        {list(view.kit)}
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl leading-tight font-bold">{say("documents.rest.title")}</h2>
        {list(view.rest)}
      </section>
    </div>
  );
}
