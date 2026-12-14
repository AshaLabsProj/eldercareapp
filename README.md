# Elder care app

A web app that helps a family get on the same page about an aging parent, then work through one shared plan.

**Where the build stands:** every screen that can work without a database is built on sample data
(Milestones 1a, 2 and 4). What is left needs real storage: two people on two phones, text nudges, and
anything that depends on dates. Nothing is saved yet: a preview user's answers, plan choices and document
notes stay in their browser tab. The plan is in `docs/build-plan.md`.

## What you can try

| Page | What it shows |
|---|---|
| `/` | The idea, with two real rows from a sample family |
| `/assessment` | The questions, one per screen, with follow-ups when a category is flagged |
| `/reveal` | The side-by-side view for seven sample families, or for your own preview answers beside a sample sibling |
| `/plan` | The plan that follows: what to do first, what waits, what is in place, pace and lanes |
| `/documents` | The document locator: whether each paper exists and where it is kept |
| `/summary` | A one or two page summary to print for a doctor or care manager |
| `/help` | National organisations and locators, with the most relevant first |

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
| Pack the screens into one file to share with a tester | `npm run preview:build` |

**About the tests:** `npm test` should report everything passing. The example families from the answer
key run through the real content (`scenarios.test.ts`). Rule edges, question order and the side-by-side
view each have their own tests.

## Sharing a preview with a tester

`npm run preview:build` writes `preview-dist/index.html`: every screen in one file, with no server and no
database. Whatever a tester does stays in their own browser tab. It is published as a Claude artifact, and
republishing the same artifact keeps its link. The print button is left out there, because that page
cannot print.

## When the content sheet changes

1. Download the sheet as .xlsx and save it over `content/content.xlsx`.
2. Run `npm run content`, then `npm test`.

If a question, rule, task or document points at an ID that does not exist, the tests and the build both
stop and list the problems in plain language.

## The database

Built last. The tables are written out in `supabase/migrations/0001_initial_schema.sql`, but no database
exists yet. Everything under `src/lib/preview/` is temporary and is replaced when it does.

## What is where

| Path | What it is |
|---|---|
| `CLAUDE.md` | Standing instructions for every build session |
| `AGENTS.md` | Notes from Next.js about its current conventions |
| `docs/` | Product brief, build plan, data model, decisions, rule notes, source material |
| `content/` | Questions, rules, tasks, documents, labels, wording and resources as JSON, plus the sheet they came from |
| `src/app/` | The pages |
| `src/components/` | The screens' building blocks |
| `src/lib/assessment/` | Which questions to ask, and in what order |
| `src/lib/reveal/` | Works out what the side-by-side view shows |
| `src/lib/plan/` | Works out the plan: which tasks show, in what order, and what is open at each pace |
| `src/lib/documents/`, `summary/`, `help/` | Work out the document locator, the visit summary and the help page |
| `src/lib/preview/` | Temporary: sample families and in-browser answers, until the database exists |
| `src/lib/content/` | Loads the content and checks that its IDs agree |
| `src/lib/rules/` | The rule engine: `config.ts` holds the settings from the Rules tab, `engine.ts` applies them |
| `tests/` | Content checks, rule edges, question order, the side-by-side view, the plan, and the example families |
| `scripts/` | Sheet-to-JSON converter, the rules answer key, and the preview packer |
| `preview-shell/` | The small wrapper that turns the screens into one shareable file |
| `supabase/migrations/` | The database tables |

To check the answer key by itself: `python3 scripts/reference_scoring.py`
