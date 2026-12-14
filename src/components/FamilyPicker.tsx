"use client";

import { say } from "@/lib/content";

/** PREVIEW ONLY: choose which sample family a screen shows. */
export function FamilyPicker({
  id,
  options,
  onChoose,
}: {
  id: string;
  options: { id: string; title: string }[];
  onChoose: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-line p-4">
      <label htmlFor="family" className="text-sm font-semibold">
        Sample family
      </label>
      <select
        id="family"
        value={id}
        onChange={(event) => onChoose(event.target.value)}
        className="w-full rounded-xl border border-line bg-paper px-3 py-3 text-base"
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.title}
          </option>
        ))}
      </select>
      <p className="text-sm text-ink-soft">{say("sample.notice")}</p>
    </div>
  );
}
