# First prompt for Claude Code

Paste this as your first message:

> Read CLAUDE.md, docs/product-brief.md, docs/build-plan.md, docs/rule-notes.md and docs/decisions.md.
> Then look through content/ and tests/scenarios.json, and run `python3 scripts/reference_scoring.py`.
>
> Before writing any code, tell me in plain language: (1) what you understand the app to be, (2) anything in
> the content or rules that looks inconsistent or unclear, and (3) your plan for Milestone 0, including what
> accounts or services I need to set up myself.
>
> Wait for my go-ahead, then build Milestone 0 only.

For each later milestone:

> Build Milestone N from docs/build-plan.md. When you are done, walk me through its checks one by one and
> tell me exactly how to try each on my phone.

When the content sheet changes, download it as .xlsx, replace content/content.xlsx, and say:

> The content sheet changed. Run scripts/sheet_to_json.py, run the tests, and tell me what changed and
> whether anything broke.
