# Elder care app

A web app that helps adult children get on the same page about an aging parent, then work through
one shared, prioritized plan. Read `docs/product-brief.md` and `docs/build-plan.md` before writing code.

## Who you are working with

The owner is not a coder. They manage the build by prompting and reviewing.

- Explain what you did and why in plain language. No jargon without a one-line definition.
- Work one milestone at a time, in the order in `docs/build-plan.md`. Do not start the next until the
  current one meets its acceptance checks.
- Ask before adding a paid service, a new dependency with a cost, or anything that stores new personal data.
- Small commits with clear messages. Keep `README.md` current on how to run the app and the tests.
- When something in the content or rules looks wrong, say so and propose the fix. Do not silently work around it.

## Rules that do not bend

1. **Content is data.** Every question, rule label, task and document name comes from `content/*.json`,
   and so does every sentence that carries tone (the Wording tab, read with `say()`). Never hardcode that
   text in components. Short button and form labels may live in code. The owner edits the content sheet.
2. **Rules decide, not AI.** Stage, levels, ranking and side-by-side labels come from a deterministic rule
   engine. No language model writes or ranks care advice. Every recommendation shows its source.
3. **The answer key must pass.** `tests/scenarios.json` holds example families with expected results, produced by
   `scripts/reference_scoring.py`. Port those scenarios into the app's test suite. They must all pass before a
   milestone is done. If you think an expected result is wrong, stop and raise it.
4. **Blind, then reveal.** No one sees another person's answers until everyone invited has submitted.
5. **Minimal personal data.** First name and phone number per caregiver. A first name or nickname for the
   loved one. Observations and document locations. Never the documents themselves, never ID, account or
   insurance numbers, never passwords.
6. **Tone.** Encouraging, factual, never alarmist. One "do this first" at a time. Show readiness, not risk.
   Only the Today and This week tasks are allowed to be urgent, and they stay calm.
7. **Not advice.** The app never diagnoses. It prepares the question and names who confirms the answer.
8. **Include the loved one.** Their answers get their own column and appear on any task they bear on.

## Defaults (change only with the owner's agreement)

- Next.js with TypeScript, mobile-first, no app-store app. Read `AGENTS.md` before writing Next.js code:
  this version differs from older ones.
- The database is built last, at the owner's request. Until then screens run on sample families and
  in-browser answers under `src/lib/preview/`. Do not add storage before the database milestone.
- Postgres (Supabase) for data. Tables are locked to browsers. All reads and writes go through the app's
  server, which checks the person's invite link, so a person only reads their own family's data.
- Each person joins through a private invite link. Sign-in by text code arrives with the texting milestone.
- Text messages through Twilio, added in milestone 3 only.
- USA only. Other countries later, as separate resource packs.

## Where things are

- `content/` the content the app reads. `content.xlsx` is a copy of the owner's content sheet.
- `scripts/sheet_to_json.py` rebuilds the JSON from the sheet. Run it whenever the sheet changes.
- `scripts/reference_scoring.py` the answer key for the rules.
- `tests/scenarios.json` example families and their expected results.
- `src/lib/content/` loads and validates the content. `src/lib/rules/` is the rule engine;
  its settings in `config.ts` mirror the Rules tab and `scripts/reference_scoring.py`. Change all three together.
- `src/lib/assessment/` decides which questions to ask. `src/lib/reveal/` builds the side-by-side view.
  `src/lib/plan/` builds the plan. `src/lib/documents/`, `summary/` and `help/` build the other screens.
  All are plain functions with tests; components only draw their output.
- `src/app/globals.css` holds the design notes: one typeface, the colours, and what each is for.
- `supabase/migrations/` the database tables.
- `docs/` the brief, build plan, data model, decisions, rule notes and source material.
