"""Turn the content workbook into JSON the app reads.

Usage: python3 scripts/sheet_to_json.py content/content.xlsx content/
Run it again whenever the content sheet changes (download the Sheet as .xlsx first).
"""
import json
import sys
from pathlib import Path

from openpyxl import load_workbook

KEYS = {
    "Questions": ["id", "category", "question", "concern_answer", "weight", "urgency", "pass", "who_answers",
                  "answer_options", "in_side_by_side", "why_we_ask", "source", "links", "answer_type"],
    "Rules": ["id", "group", "when", "then", "why"],
    "Tasks": ["id", "category", "do_this", "when_shown", "crisis_kit", "time", "cost", "who_confirms", "ask_them",
              "with_loved_one", "triggered_by", "step", "document", "where_to_go", "link"],
    "Documents": ["document", "why_it_matters", "category", "crisis_kit", "status_options", "who_helps",
                  "related_task"],
    "Labels": ["key", "shown_as", "meaning", "prompt", "order"],
    "Wording": ["key", "where", "text"],
    "Resources": ["name", "helps_with", "link", "phone", "kind", "categories", "order"],
}
LISTS = {"links", "triggered_by", "categories"}
SLASH_LISTS = {"answer_options", "status_options"}


def convert(xlsx, out_dir):
    wb = load_workbook(xlsx, data_only=True)
    out = Path(out_dir)
    for sheet, keys in KEYS.items():
        rows = []
        for raw in wb[sheet].iter_rows(min_row=2, values_only=True):
            if raw[0] is None:
                continue
            row = {}
            for key, value in zip(keys, raw):
                if key in LISTS:
                    value = [v.strip() for v in (value or "").split(",") if v.strip()]
                elif key in SLASH_LISTS:
                    value = [v.strip() for v in (value or "").split(" / ") if v.strip()]
                elif value is None:
                    value = ""
                row[key] = value
            rows.append(row)
        (out / f"{sheet.lower()}.json").write_text(json.dumps(rows, indent=2, ensure_ascii=False) + "\n")
        print(f"{sheet}: {len(rows)} rows")


if __name__ == "__main__":
    convert(sys.argv[1], sys.argv[2])
