# Data model

Plain-language description. Choose table and column names that fit the framework.

| Thing | What it holds | Notes |
|---|---|---|
| Family | The loved one's first name or nickname, setup answers, stage, pace, created date | One loved one per family in version 1 |
| Person | First name, role (lead, caregiver, loved one), how often they see the loved one, invite token | Phone number added in milestone 3 |
| Assessment | Which family, which round, started and submitted times per person | A new round at each recheck |
| Answer | Person, question ID, answer, optional short note | Hidden from others until the round is revealed |
| Task state | Family, task ID, status (open, done, skipped, later), owner, dates | Task text always comes from content |
| Document location | Family, document name, status, free-text location | Never the document or its numbers |
| Confidence check | Person, date, 0 to 10 | Day 1 and day 30 |
| Message log | Person, task ID, sent and reply times | Milestone 3. Consent and opt-out recorded |

## Never stored

Uploaded documents. Social Security, Medicare, insurance, bank or card numbers. Passwords. Medical records.
Anything about the loved one beyond a first name, the observations in the assessment, and document locations.

## Access

A person reads only their own family's data. Before reveal, a person reads only their own answers.
Anyone in a family can delete their own answers. The lead can delete the family and everything in it.
