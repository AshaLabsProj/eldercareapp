# Decisions

## Decided by the owner

- Build the shared sibling version first. No single-person prototype.
- Borrow the text-first approach from Instinct, the AI assistant you text.
- One country pack in version 1: USA.
- Build the database last. Until then the screens run on sample families, and a preview user's own answers
  stay in their browser tab.

## Defaults chosen, open to change

| Topic | Default | Why |
|---|---|---|
| Stack | Next.js, TypeScript, Postgres on Supabase, Twilio for texts | Common, well documented, works on phones without an app store |
| Sign-in | Private invite link in milestone 1, text code from milestone 3 | Lets the core be tested before carrier approval |
| Texting | One to one, not a group chat bot | Much simpler to build and to get approved |
| Loved one | Optional short version with its own invite link | Includes them without blocking the reveal |
| Database access | Tables locked to browsers; the app's server checks the invite link on every request | One place enforces "blind, then reveal" |
| Personal data | First name and phone number only | The interview: "we don't really need to collect their personal information" |

## Rule gaps filled during the build (the owner can overrule any of these)

- Any two different clear answers are a disagreement, so "Yes" against "Doesn't drive" is Talk about it.
- A recent hospital stay, ER visit or fall reported by any caregiver starts crisis mode.
- A follow-up question one person was never shown reads as a Blind spot, not a disagreement.

## Still open

- Does the reveal wait for the loved one's answers, or only for caregivers? Default: only caregivers.
- Who may remove a caregiver who never answers? Default: the lead.
- Weights and thresholds in the Rules tab are a starting point and need clinical review.
- Times and costs in the Tasks tab are estimates.
- Revenue model. Not in version 1. No ads or paid placements.
