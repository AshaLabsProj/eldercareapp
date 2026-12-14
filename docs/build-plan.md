# Build plan

Build in this order. Each milestone ends with checks the owner can do without reading code.

## Milestone 0: project setup (done)

- Create the app skeleton, the database, and a test runner.
- Load `content/*.json` at build time and fail loudly if an ID referenced in one file is missing in another.
- Port `tests/scenarios.json` into the test suite, calling a rule engine that does not exist yet.

Checks: the app opens on a phone-sized screen. The test command runs and reports six failing scenarios.

Left for the owner before Milestone 1: create a Supabase project and run
`supabase/migrations/0001_initial_schema.sql` in it.

## Milestone 1: shared assessment and blind reveal

- A lead creates a family: their first name, the loved one's first name or nickname, and the setup questions.
- The lead gets a private invite link for each other caregiver, and one for the loved one's short version.
- Each caregiver answers the core questions alone. Follow-up questions appear for a category once a core
  question in it gets its concern answer (rule R03).
- Answers stay hidden until everyone invited has submitted (R20). The lead can remove someone who will not answer.
- The reveal shows answers side by side with the labels from R21 to R27, how often each person sees the loved
  one, and a conversation prompt on "Talk about it" and "Blind spot" rows.
- The rule engine exists and passes every scenario in the answer key. (Done: seven scenarios.)

Checks: two people on two phones complete it and neither can see the other's answers early. The reveal
labels match what you would expect from the Rules tab. Every scenario passes.

## Milestone 2: the plan

- Show the stage, the top three categories, and one "do this first" task per category (R10 to R19).
- Each task card shows time, cost, who confirms it, what to ask them, what to ask or observe with the loved
  one, the document involved, and where to go with a link.
- Today and This week tasks appear above the plan with their phone number.
- Crisis mode shows only Today tasks, Crisis kit tasks and T-HM4 until the lead marks "things have settled".
- Lanes with owners when two or more people share the work, and the pace setting (R28 to R31).
- Marking a task done shows its "who confirms it" step (R40).
- Readiness view: progress by category, worded as readiness, never as risk.
- Ask the confidence question on day 1 and day 30 (R38).

Checks: each example family in the answer key, entered by hand, shows the stage and top three in
`tests/scenarios.json`. A solo caregiver on Gentle pace sees exactly one open task.

## Milestone 3: text nudges

- Start US carrier registration for the sending number as soon as this milestone is scheduled. Approval can
  take weeks.
- Sign-in by text code. Consent to receive texts is asked for and recorded, and "stop" always works.
- Nudges follow R39: frequency by pace, none between 8 pm and 8 am local time.
- Reply "done" marks the task done. Reply "later" snoozes it.
- Texts to each person one to one. No group chat in this milestone.

Checks: you receive one nudge for your open task, reply "done", and see it ticked in the app.

## Milestone 4: locators, documents, summary

- Local help: link out to the national locators named in the Tasks tab. No directory of our own.
- Document locator: for each row in `documents.json`, record status and where it is kept. Location text only.
- Printable summary for a doctor or care manager visit: what each person has seen, the open questions, the
  loved one's own answers.
- Recheck prompt every 3 months or after a hospital stay or fall (R37), and the outside review task (R41).

Checks: the summary prints on one or two pages and contains no ID, account or insurance numbers.

## Before real families use it

- A geriatric clinician reviews the Questions and Rules tabs. An elder law attorney reviews the Legal tasks.
- Recheck every link and phone number in the Tasks tab.
- Privacy review of what is stored, and a plain-language privacy notice.
- Five families from the target group try it. Watch for overwhelm and for tone.
