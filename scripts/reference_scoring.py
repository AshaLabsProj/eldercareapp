"""Reference implementation of the scoring, stage, ranking and side-by-side rules.

This is the answer key, not app code. The app's own rule engine must give the same results
for every family in tests/scenarios.json.

Usage: python3 scripts/reference_scoring.py          # check scenarios against their expected results
       python3 scripts/reference_scoring.py --write  # recompute and save expected results
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HEALTH, MEMORY, DAILY = "Health and medications", "Memory and thinking", "Daily living and home safety"
MONEY, LEGAL, CONNECTION = "Money and benefits", "Legal and documents", "Connection and mood"
CAREGIVER = "Caregiver capacity"
CONDITION = [HEALTH, MEMORY, DAILY, CONNECTION]             # R08: only these set the stage
RANK_ORDER = [HEALTH, MEMORY, DAILY, LEGAL, MONEY, CONNECTION]  # R11 tie-break
LEVELS = ["Act", "Watch", "Steady"]
UNSEEN = {"Haven't seen", "Not sure"}


def default_answer(q):
    """An unanswered question counts as the answer that raises no concern."""
    return {"Yes": "No", "No": "Yes", "20 or more": "0 to 4"}.get(q["concern_answer"], "")


def evaluate(scenario, questions):
    setup = scenario.get("setup", {})
    caregivers = [p for p in scenario["people"] if p["role"] != "Loved one"]
    scored = [q for q in questions if q["weight"] and q["category"] in RANK_ORDER + [CAREGIVER]]

    def ans(person, q):
        return person["answers"].get(q["id"], default_answer(q))

    def weight(q):
        return 3 if q["id"] == "DL6" and setup.get("SU2") == "Alone" else q["weight"]  # R36

    concerns = [q for q in scored if any(ans(p, q) == q["concern_answer"] for p in caregivers)]  # R01
    concern_ids = {q["id"] for q in concerns}

    levels = {}
    for cat in RANK_ORDER + [CAREGIVER]:
        mine = [q for q in concerns if q["category"] == cat]
        score = sum(weight(q) for q in mine)
        if score >= 5 or any(weight(q) == 3 for q in mine):   # R06
            levels[cat] = "Act"
        elif score >= 2:                                      # R05
            levels[cat] = "Watch"
        else:                                                 # R04
            levels[cat] = "Steady"

    def urgent(kind):
        return sorted({t for q in concerns if q["urgency"] == kind for t in q["links"] if t.startswith("T-")})

    today, this_week = urgent("Today"), urgent("This week")

    recent_event = setup.get("SU3") == "Yes" or any(p["answers"].get("SU3") == "Yes" for p in caregivers)
    if recent_event or today:                                 # R07
        stage = "In a crisis"
    elif any(levels[c] == "Act" for c in CONDITION) or sum(levels[c] == "Watch" for c in CONDITION) >= 2:  # R08
        stage = "Things are changing"
    else:                                                     # R09
        stage = "Getting ahead"

    ranked = sorted(RANK_ORDER, key=lambda c: (LEVELS.index(levels[c]), RANK_ORDER.index(c)))  # R11
    top3 = ranked[:3]
    legal_gap = [i for i in ("LD1", "LD2") if i in concern_ids]
    if legal_gap and LEGAL not in top3:                       # R12: Legal takes the third place
        top3[2] = LEGAL
    first_tasks = []
    if legal_gap and levels[MEMORY] in ("Act", "Watch"):      # R13
        first_tasks = ["T-" + i for i in legal_gap]

    labels = {}
    if len(caregivers) >= 2:
        for q in questions:
            if q["in_side_by_side"] != "Yes" or not q["weight"]:
                continue
            if q["pass"] == "Follow-up":
                # Follow-ups are only shown to a person whose own answers flagged the category (R03).
                # If nobody answered one it is left out; a person who was not asked counts as "has not seen".
                given = [p["answers"].get(q["id"]) for p in caregivers]
                if all(a is None for a in given):
                    continue
            else:
                given = [ans(p, q) for p in caregivers]
            unseen = [a for a in given if a is None or a in UNSEEN]
            clear = {a for a in given if a is not None and a not in UNSEEN}  # includes "Doesn't drive"
            if len(clear) >= 2:                               # R22: two different clear answers
                label = "Talk about it"
            elif clear and unseen:                            # R23
                label = "Blind spot"
            elif not clear:                                   # R24
                label = "Find out"
            elif q["category"] in (LEGAL, MONEY) and all(a == q["concern_answer"] for a in given):  # R25
                label = "Shared gap"
            else:                                             # R21
                label = "Aligned"
            if label != "Aligned":
                labels[q["id"]] = label

    return {
        "stage": stage,
        "levels": levels,
        "top3": top3,
        "today_tasks": today,
        "this_week_tasks": this_week,
        "first_tasks": first_tasks,
        "show_caregiver_item": "CC3" in concern_ids,          # R14
        "labels_other_than_aligned": labels,
    }


def main():
    questions = json.loads((ROOT / "content/questions.json").read_text())
    path = ROOT / "tests/scenarios.json"
    scenarios = json.loads(path.read_text())
    failed = 0
    for s in scenarios:
        result = evaluate(s, questions)
        if "--write" in sys.argv:
            s["expected"] = result
        elif s.get("expected") != result:
            failed += 1
            print(f"FAIL {s['id']}: expected {s.get('expected')}\n     got {result}")
        else:
            print(f"ok   {s['id']}  {s['title']}")
    if "--write" in sys.argv:
        path.write_text(json.dumps(scenarios, indent=2, ensure_ascii=False) + "\n")
        print(f"wrote expected results for {len(scenarios)} scenarios")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
