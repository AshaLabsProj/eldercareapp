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

## What the owner can change without a build session

Question wording, weights, urgency, pass, answer options and links. Task and document rows. Category names.
Everything on the Labels and Wording tabs except the Key column.

Changing a rule itself (a threshold, the tie-break order, which categories set the stage) needs three edits
together: the Rules tab, `src/lib/rules/config.ts`, and `scripts/reference_scoring.py`. Then regenerate the
answer key with `python3 scripts/reference_scoring.py --write` and run `npm test`.

Not in the answer key yet, so write tests as you build them: follow-up questions (R03), crisis mode content
(R18), pace (R28 to R30), tailoring (R32 to R35), nudges (R39).
