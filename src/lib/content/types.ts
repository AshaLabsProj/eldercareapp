// The shape of each row in content/*.json. These files are generated from the
// owner's content sheet by scripts/sheet_to_json.py. Never edit them by hand.

export type Urgency = "Today" | "This week" | "Routine";
export type Pass = "Core" | "Follow-up";
export type WhenShown = "Proactive" | "Reactive" | "This week" | "Today";
export type YesNo = "Yes" | "No";
export type AnswerType = "One" | "Several" | "Up to 3" | "Text";

export interface Question {
  id: string;
  category: string;
  question: string;
  concern_answer: string;
  weight: number;
  urgency: Urgency;
  pass: Pass;
  who_answers: string;
  answer_options: string[];
  in_side_by_side: string;
  why_we_ask: string;
  source: string;
  links: string[];
  answer_type: AnswerType;
}

export interface Rule {
  id: string;
  group: string;
  when: string;
  then: string;
  why: string;
}

export interface Task {
  id: string;
  category: string;
  do_this: string;
  when_shown: WhenShown;
  crisis_kit: YesNo;
  time: string;
  cost: string;
  who_confirms: string;
  ask_them: string;
  with_loved_one: string;
  triggered_by: string[];
  step: number;
  document: string;
  where_to_go: string;
  link: string;
}

export interface DocumentItem {
  document: string;
  why_it_matters: string;
  category: string;
  crisis_kit: YesNo;
  status_options: string[];
  who_helps: string;
  related_task: string;
}

/** A side-by-side label. `key` is what the rule engine returns; `shown_as` is what people read. */
export interface Label {
  key: string;
  shown_as: string;
  meaning: string;
  prompt: string;
  order: number;
}

/** One of the app's own sentences. `text` may hold placeholders such as {total}. */
export interface Wording {
  key: string;
  where: string;
  text: string;
}

/** An organisation families are sent to. `categories` are question ID prefixes such as HM or LD. */
export interface Resource {
  name: string;
  helps_with: string;
  link: string;
  phone: string;
  kind: string;
  categories: string[];
  order: number;
}

export interface Content {
  questions: Question[];
  rules: Rule[];
  tasks: Task[];
  documents: DocumentItem[];
  labels: Label[];
  wording: Wording[];
  resources: Resource[];
}
