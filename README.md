# Elder care app

A web app that helps a family get on the same page about an aging parent, then work through one shared plan.

**Where the build stands:** Milestone 0 is done (foundation). Milestone 1, the shared assessment and
side-by-side view, is next. The plan is in `docs/build-plan.md`.

## Run it

You need Node.js 22 or newer.

| To do this | Type this |
|---|---|
| Install everything (first time only) | `npm install` |
| Open the app on your computer at http://localhost:3000 | `npm run dev` |
| Run the tests | `npm test` |
| Check the code for type and style errors | `npm run typecheck` and `npm run lint` |
| Build the version that would go live | `npm run build` |
| Rebuild the content after the sheet changes | `npm run content` |

**About the tests right now:** `npm test` reports 5 passing and 6 failing. The 6 failures are the example
families in `tests/scenarios.json`. They fail on purpose until the rule engine is built in Milestone 1,
and all 6 must pass before Milestone 1 is done.

## When the content sheet changes

1. Download the sheet as .xlsx and save it over `content/content.xlsx`.
2. Run `npm run content`, then `npm test`.

If a question, rule, task or document points at an ID that does not exist, the tests and the build both
stop and list the problems in plain language.

## The database

The tables are written out in `supabase/migrations/0001_initial_schema.sql`, but no database exists yet.
Before Milestone 1 the owner creates a Supabase project and copies `.env.example` to `.env.local` with its
two values.

## What is where

| Path | What it is |
|---|---|
| `CLAUDE.md` | Standing instructions for every build session |
| `AGENTS.md` | Notes from Next.js about its current conventions |
| `docs/` | Product brief, build plan, data model, decisions, rule notes, source material |
| `content/` | Questions, rules, tasks and documents as JSON, plus the sheet they came from |
| `src/app/` | The pages |
| `src/lib/content/` | Loads the content and checks that its IDs agree |
| `src/lib/rules/` | The rule engine (a placeholder until Milestone 1) |
| `tests/` | Content checks and the six example families |
| `scripts/` | Sheet-to-JSON converter and the rules answer key |
| `supabase/migrations/` | The database tables |

To check the answer key by itself: `python3 scripts/reference_scoring.py`
