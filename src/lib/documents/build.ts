import type { Content, DocumentItem, Task } from "@/lib/content/types";

/** What a family has noted about one document: whether it exists and where it is kept. Never its contents. */
export interface DocumentNote {
  status?: string;
  location?: string;
}
export type DocumentNotes = Record<string, DocumentNote>;

export interface DocumentRow {
  item: DocumentItem;
  status: string | null;
  location: string;
  /** True when the family has it and knows where it is: the first status option on the Documents tab. */
  located: boolean;
  /** The plan step that gets this document in place. */
  task: Task | undefined;
}

export interface DocumentsView {
  /** The documents needed first in an emergency. */
  kit: DocumentRow[];
  rest: DocumentRow[];
  known: number;
  total: number;
}

/**
 * True when text looks like it holds an ID, account, insurance or phone number: six or more digits in a
 * row, allowing spaces or dashes between them. The app records where a document is kept, never what it says.
 */
export function hasSensitiveNumber(text: string): boolean {
  return /(?:\d[\s-]?){6,}/.test(text);
}

/** The document locator for one family. The first status option on the Documents tab means "located". */
export function buildDocuments(content: Content, notes: DocumentNotes): DocumentsView {
  const rows = content.documents.map((item): DocumentRow => {
    const note = notes[item.document] ?? {};
    const status = note.status && item.status_options.includes(note.status) ? note.status : null;
    return {
      item,
      status,
      location: note.location ?? "",
      located: status !== null && status === item.status_options[0],
      task: content.tasks.find((task) => task.id === item.related_task),
    };
  });
  return {
    kit: rows.filter((row) => row.item.crisis_kit === "Yes"),
    rest: rows.filter((row) => row.item.crisis_kit !== "Yes"),
    known: rows.filter((row) => row.located).length,
    total: rows.length,
  };
}
