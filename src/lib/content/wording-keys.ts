// Every sentence the screens ask the Wording tab for. The content check fails if one is missing,
// so a screen can never show a blank where a sentence should be.
export const WORDING_KEYS = [
  "home.headline",
  "home.intro",
  "preview.notice",
  "sample.notice",
  "assessment.intro.title",
  "assessment.intro.body",
  "assessment.intro.private",
  "assessment.followup",
  "assessment.done.title",
  "assessment.done.body",
  "reveal.title",
  "reveal.summary",
  "reveal.summary.rest",
  "reveal.summary.all",
  "reveal.sees",
  "reveal.everyone",
  "reveal.not_asked",
  "reveal.one_person",
  "reveal.load.title",
  "reveal.load.body",
  "reveal.loved_one.title",
  "reveal.loved_one.body",
] as const;

export type WordingKey = (typeof WORDING_KEYS)[number];

/** The labels the rule engine can return. Each needs a row on the Labels tab. */
export const LABEL_KEYS = ["Talk about it", "Blind spot", "Find out", "Shared gap", "Aligned"] as const;
