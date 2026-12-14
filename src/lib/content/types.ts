// The shape of each row in content/*.json. These files are generated from the
// owner's content sheet by scripts/sheet_to_json.py. Never edit them by hand.

export type Urgency = "Today" | "This week" | "Routine";
export type Pass = "Core" | "Follow-up";
export type WhenShown = "Proactive" | "Reactive" | "This week" | "Today";
export type YesNo = "Yes" | "No";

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

export interface Content {
  questions: Question[];
  rules: Rule[];
  tasks: Task[];
  documents: DocumentItem[];
}
