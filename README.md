# Elder care app: starter folder

Everything needed to start the build in Claude Code.

1. Put this folder in a GitHub repository.
2. Open that repository in Claude Code.
3. Paste the prompt in `docs/first-prompt.md`.

Claude Code reads `CLAUDE.md` by itself at the start of every session.

| Path | What it is |
|---|---|
| `CLAUDE.md` | Standing instructions for every build session |
| `docs/product-brief.md` | What the app is, who it is for, how it should feel |
| `docs/build-plan.md` | Milestones in order, each with checks you can do yourself |
| `docs/data-model.md` | What is stored and what is never stored |
| `docs/decisions.md` | Decisions made, defaults chosen, questions still open |
| `docs/rule-notes.md` | How the rules are read where the sheet leaves room |
| `docs/first-prompt.md` | The first message to send in Claude Code |
| `docs/source/` | The interview and requirements, and the resource directory |
| `content/` | Questions, rules, tasks and documents as JSON, plus the sheet they came from |
| `scripts/` | Sheet-to-JSON converter and the rules answer key |
| `tests/scenarios.json` | Six example families with expected results |

To check the answer key: `python3 scripts/reference_scoring.py`
