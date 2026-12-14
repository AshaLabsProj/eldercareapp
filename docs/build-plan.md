# Build plan

Build in this order. Each milestone ends with checks the owner can do without reading code.

## Milestone 0: project setup (done)

- Create the app skeleton, the database, and a test runner.
- Load `content/*.json` at build time and fail loudly if an ID referenced in one file is missing in another.
- Port `tests/scenarios.json` into the test suite, calling a rule engine that does not exist yet.

Checks: the app opens on a phone-sized screen. The test command runs and reports six failing scenarios.

The database itself is built last, at the owner's request. See the final milestone.

## Milestone 1: shared assessment and blind reveal

The owner chose to build the database last. So this milestone is built on sample data first (1a), and the
parts that need real storage wait for the final milestone (1b).

### 1a. On sample data (done)

- The rule engine exists and passes every scenario in the answer key.
- One caregiver answers the core questions, one per screen. Follow-up questions appear for a category once
  one of their core answers in it is its concern answer (rule R03). Answers stay in the browser tab.
- The side-by-side view shows the sample families with the labels from R21 to R27, how often each person
  sees the loved one, a conversation prompt on "Talk about it", "Blind spot" and "Find out", what each
  caregiver is carrying, and the loved one's own answers in their own section.
- Labels and the app's own sentences come from the Labels and Wording tabs of the content sheet.

Checks: on a phone-sized screen you can answer every question and see your answers beside a sample sibling.
The labels match what you would expect from the Rules tab. Every scenario passes.

### 1b. With real storage (waits for the database milestone)

- A lead creates a family: their first name, the loved one's first name or nickname, and the setup questions.
- The lead gets a private invite link for each other caregiver, and one for the loved one's short version.
- Answers stay hidden until everyone invited has submitted (R20). The lead can remove someone who will not answer.
- The loved one's short version, including the "Up to 3" and "Text" answer types.

Checks: two people on two phones complete it and neither can see the other's answers early.

## Milestone 2: the plan (done on sample data)

- Show the stage, the top three categories, and one "do this first" task per category (R10 to R19).
- Each task card shows time, cost, who confirms it, what to ask them, what to ask or observe with the loved
  one, the document involved, and its source with a link.
- Today and This week tasks appear above the plan, with phone numbers as tap-to-call links.
- Crisis mode shows only Today tasks, Crisis kit tasks and T-HM4 until the lead marks "things have settled".
- Lanes with owners when two or more people share the work, and the pace setting (R28 to R31).
- Marking a task done shows its "who confirms it" step (R40).
- Readiness view: what is already in place by category, worded as readiness, never as risk.
- The confidence question (R38) and the outside review once the first steps are done (R41).

Checks (both are automated in `tests/plan.test.ts`): each example family shows the stage and top three in
`tests/scenarios.json`. A solo caregiver on Gentle pace sees exactly one open task.

Waits for the database milestone: asking the confidence question again on day 30, and plan choices
(done, pace, lane owners) being shared between people instead of kept in one browser tab.

## Milestone 3: text nudges

- Start US carrier registration for the sending number as soon as this milestone is scheduled. Approval can
  take weeks.
- Sign-in by text code. Consent to receive texts is asked for and recorded, and "stop" always works.
- Nudges follow R39: frequency by pace, none between 8 pm and 8 am local time.
- Reply "done" marks the task done. Reply "later" snoozes it.
- Texts to each person one to one. No group chat in this milestone.

Checks: you receive one nudge for your open task, reply "done", and see it ticked in the app.

## Milestone 4: locators, documents, summary (done on sample data)

- Local help: a page of national organisations and locators from the Resources tab, with the ones that
  match what the family is working on first. No directory of our own, no paid listings.
- Document locator: for each row in `documents.json`, record status and where it is kept. Location text
  only. Text that looks like an ID, account or phone number is not kept.
- Printable summary for a doctor or care manager visit: who contributed, background, what each person has
  seen, questions to ask, and the loved one's own answers. A doctor's version leaves out legal and money.
- The outside review task (R41) was built with the plan in Milestone 2.

Checks: the summary prints on one or two pages and contains no ID, account or insurance numbers. Both were
checked: every sample family prints on one page, a family with every question flagged prints on two, and
`tests/milestone4.test.ts` scans every sample summary for number-like text.

Waits for the database milestone: the recheck prompt after 3 months or a hospital stay (R37), which needs
dates stored, and document notes being shared between people.

## Final milestone: the database

- The owner creates a Supabase project and runs `supabase/migrations/0001_initial_schema.sql` in it.
- Replace the preview storage (`src/lib/preview/`) with real storage behind the app's server.
- Finish Milestone 1b, then re-run every earlier milestone's checks with two real people on two phones.
- Milestone 3 (text nudges) needs phone numbers stored, so it comes after this.

## Before real families use it

- A geriatric clinician reviews the Questions and Rules tabs. An elder law attorney reviews the Legal tasks.
- Recheck every link and phone number in the Tasks tab.
- Privacy review of what is stored, and a plain-language privacy notice.
- Five families from the target group try it. Watch for overwhelm and for tone.
