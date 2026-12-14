# Rule notes

The Rules tab is written for people. Where it leaves room, the build follows these readings.
`scripts/reference_scoring.py` implements them and is the answer key.

1. **Unanswered questions** count as the answer that raises no concern.
2. **Who counts for scoring.** Caregivers only. The loved one's answers never change a score.
3. **Weight 3 means Act.** One weight-3 concern puts its category at Act even if the score is under 5.
4. **DL6 is weight 3** when the loved one lives alone (R36).
5. **Stage looks at four categories only**: Health, Memory, Daily living, Connection. Legal, Money and
   Caregiver capacity never set the stage.
6. **A This week task does not start crisis mode.** Only SU3 = Yes or a Today task does.
7. **Legal floor (R12).** If LD1 or LD2 is No and Legal is not already in the top three, Legal replaces
   the third category.
8. **First tasks (R13)** list only the ones actually missing: T-LD1 if LD1 is No, T-LD2 if LD2 is No.
9. **Side-by-side labels, first match wins:** Talk about it, then Blind spot, then Find out, then Shared gap,
   then Aligned. "Not sure" is treated like "Haven't seen".
10. **Labels need two caregivers.** With one caregiver there is no side-by-side view.
11. **Caregiver capacity** is scored for its level but is not one of the six ranked categories. It appears
    as a fourth item when CC3 is Yes (R14).

12. **Any two different clear answers are a disagreement.** "Yes" against "No" is the usual case, but
    "Yes" against "Doesn't drive" on the driving question is also labelled Talk about it.
13. **A recent event counts from anyone.** The stage is In a crisis if SU3 is Yes in the family's setup
    or in any caregiver's own answers.
14. **Categories are identified by ID prefix** (HM, MT, DL, LD, MB, CM, CC), not by display name, so a
    category can be reworded in the sheet without touching the engine.

15. **Follow-up questions are compared only when someone was asked.** Each person sees a category's
    follow-ups only if their own core answers flagged it (R03), so siblings can see different follow-ups.
    A follow-up nobody answered stays out of the side-by-side view. A person who was not asked counts as
    "has not seen", so the row reads as a Blind spot, never as a disagreement.

## The plan (Milestone 2)

16. **In a crisis, unknown counts as "show it".** The crisis kit shows a crisis-kit task when its question
    was flagged, and also when its only questions are follow-ups nobody was asked, since we cannot tell
    whether it is in place.
17. **Only flagged tasks appear.** A task shows when one of its "Triggered by" questions got its concern
    answer. A category with nothing flagged reads "Nothing needed here right now".
18. **The signing documents sit above the top three (R13).** They appear under "Before the rest". The top
    three keeps the order in the answer key.
19. **One person defaults to the gentle pace (R28)**, whatever they answered. They can still speed up from
    the plan screen. On the gentle pace exactly one task is open: urgent tasks first, then the first step
    of each group in order, then the rest.
20. **A This week or Today task is always open** on the steady and fast paces.
21. **Once things have settled (R19)**, the plan is ordered by the stage the family would be in without the
    crisis triggers.
22. **Under 65 (R32)** the two Medicare tasks are hidden. The Rules tab says to replace them with "check
    current health coverage", but the Tasks tab has no such row yet.
23. **Their own words on a task (R27)** come from the "Linked tasks or rules" column of the loved one's
    questions. Today only LO3 links to a task (T-LD1).
24. **Readiness counts flagged tasks**, urgent ones included: done out of total, per category.

## Documents, summary and help (Milestone 4)

25. **"Located" is the first status option** on the Documents tab ("Have it and know where"). Keep that
    option first if the wording changes.
26. **No numbers in a location.** Six or more digits in a row, with or without spaces or dashes, is treated
    as an ID, account or phone number. The text stays on screen with a reminder but is not kept.
27. **The summary lists concerns only**: questions where at least one caregiver gave the concern answer.
    A doctor's version covers Health, Memory, Daily living and Connection. A care manager's covers all six.
28. **Questions to ask come from the plan**: the "Ask them" text of every flagged task in those categories,
    without repeats, eight at most.
29. **A resource is "for you"** when it covers one of the family's top three categories that is not steady,
    plus caregiver support when a caregiver feels overwhelmed.

## What the owner can change without a build session

Question wording, weights, urgency, pass, answer options and links. Task and document rows. Category names.
Everything on the Labels and Wording tabs except the Key column. Rows on the Resources tab.

Changing a rule itself (a threshold, the tie-break order, which categories set the stage) needs three edits
together: the Rules tab, `src/lib/rules/config.ts`, and `scripts/reference_scoring.py`. Then regenerate the
answer key with `python3 scripts/reference_scoring.py --write` and run `npm test`.

Not in the answer key, covered by their own tests instead: follow-up questions (`tests/flow.test.ts`),
crisis mode, pace, tailoring, lanes and readiness (`tests/plan.test.ts`). Still to come: nudges (R39).
