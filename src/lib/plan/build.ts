import { WHO } from "@/lib/assessment/flow";
import type { Content, Question, Task } from "@/lib/content/types";
import { RULES } from "@/lib/rules/config";
import { analyze, categoryCode } from "@/lib/rules/engine";
import type { FamilyInput, Stage } from "@/lib/rules/types";

export type Pace = "gentle" | "steady" | "fast";
export type TaskMark = "done" | "skipped";
export type LaneKey = (typeof RULES.lanes)[number]["key"];

/** What the family has done with the plan so far. In the preview this lives in the browser tab. */
export interface PlanChoices {
  marks?: Record<string, TaskMark>;
  /** A pace picked on the plan screen. It overrides the pace from the setup answers. */
  pace?: Pace;
  /** The lead has marked "things have settled" after a crisis (rule R19). */
  settled?: boolean;
  /** Who looks after each lane, by first name. */
  owners?: Partial<Record<LaneKey, string>>;
}

export interface PlanTask {
  task: Task;
  /** open: do it now. waiting: comes later at this pace. */
  state: "open" | "waiting" | "done" | "skipped";
  lane: LaneKey | null;
  owner: string | null;
  /** The loved one's own answers that bear on this task (rule R27). */
  theirWords: { question: Question; answer: string }[];
}

export interface PlanGroup {
  code: string;
  name: string;
  tasks: PlanTask[];
  /** True when this category's tasks are all shown under "Before the rest" instead (rule R13). */
  movedUp: boolean;
}

export interface Plan {
  stage: Stage;
  /** True while only the crisis kit is shown (rule R18). */
  crisisMode: boolean;
  /** True once the lead has marked a crisis as settled (rule R19). */
  settled: boolean;
  today: PlanTask[];
  thisWeek: PlanTask[];
  /** The documents only the loved one can sign, when memory is changing (rule R13). */
  firstTasks: PlanTask[];
  crisisKit: PlanTask[];
  /** The top three categories, each with its tasks in order (rule R15). */
  focus: PlanGroup[];
  /** Shown as a fourth item when a caregiver feels overwhelmed (rule R14). */
  caregiver: PlanGroup | null;
  later: PlanGroup[];
  skipped: PlanTask[];
  /** The outside review, offered once the first steps are done (rule R41). */
  review: PlanTask | null;
  readiness: { code: string; name: string; done: number; total: number }[];
  done: number;
  total: number;
  pace: Pace;
  /** True when two or more people share the work, so lanes are offered (rule R31). */
  shared: boolean;
  lanes: { key: LaneKey; owner: string | null }[];
  caregiverNames: string[];
  /** The loved one wants to decide for themselves, so every task is done with them (rule R34). */
  decideWithThem: boolean;
  openCount: number;
}

/** "T-HM1" belongs to category "HM". */
export const taskCode = (task: Task) => categoryCode(task.id.replace(/^T-/, ""));

function paceFromSetup(answer: string | undefined): Pace | undefined {
  if (!answer) return undefined;
  if (answer.startsWith(RULES.pace.gentle)) return "gentle";
  if (answer.startsWith(RULES.pace.fast)) return "fast";
  if (answer.startsWith(RULES.pace.steady)) return "steady";
  return undefined;
}

/**
 * Turns a family's answers into the plan they see: what to do first, what waits, and what is in place.
 * Deterministic and rule-based, like the engine it builds on. See the Rules tab, R10 to R41.
 */
export function buildPlan(family: FamilyInput, content: Content, choices: PlanChoices = {}): Plan {
  const analysis = analyze(family, content);
  const { evaluation, concernIds, levelByCode, nameByCode } = analysis;
  const { setup } = family;
  const marks = choices.marks ?? {};
  const caregivers = family.people.filter((person) => person.role !== RULES.lovedOneRole);
  const lovedOne = family.people.find((person) => person.role === RULES.lovedOneRole);
  const questionById = new Map(content.questions.map((q) => [q.id, q]));

  // R31: lanes need two or more people. R28: one person works through one thing at a time.
  const shared = setup[RULES.solo.question] ? setup[RULES.solo.question] !== RULES.solo.answer : caregivers.length >= 2;
  const pace: Pace = choices.pace ?? (shared ? (paceFromSetup(setup[RULES.pace.question]) ?? "steady") : "gentle");

  const memoryDiagnosis = (setup[RULES.memoryDiagnosis.question] ?? "").includes(RULES.memoryDiagnosis.includes);
  const hidden = new Set<string>([
    ...(setup[RULES.under65.question] === RULES.under65.answer ? RULES.under65.hides : []), // R32
    ...(memoryDiagnosis ? RULES.memoryDiagnosis.hides : []), // R33
  ]);
  const ruleFires: Record<string, boolean> = {
    [RULES.taskTriggers.recentEvent]: analysis.recentEvent,
    [RULES.taskTriggers.sharedWork]: shared,
    [RULES.taskTriggers.memoryDiagnosis]: memoryDiagnosis,
  };
  const triggered = (task: Task) =>
    !hidden.has(task.id) && task.triggered_by.some((id) => concernIds.has(id) || ruleFires[id] === true);

  // A crisis-kit task whose only trigger questions are follow-ups nobody was asked: we do not know
  // whether it is in place, so in a crisis it is shown to be safe (rule note 16).
  const unknown = (task: Task) => {
    const triggers = task.triggered_by.map((id) => questionById.get(id)).filter((q): q is Question => !!q && q.weight > 0);
    return (
      !hidden.has(task.id) &&
      triggers.length > 0 &&
      triggers.every((q) => q.pass === "Follow-up" && caregivers.every((person) => person.answers[q.id] === undefined))
    );
  };

  // R19: once settled, the plan is ordered by the stage the family would otherwise be in.
  const inCrisis = evaluation.stage === "In a crisis";
  const settled = inCrisis && choices.settled === true;
  const crisisMode = inCrisis && !settled;
  const orderingStage = inCrisis ? analysis.calmStage : evaluation.stage;

  // R16 and R17: which kind of task leads depends on the stage. Then the sheet's step number.
  const kindOrder = orderingStage === "Getting ahead" ? ["Proactive", "Reactive"] : ["Reactive", "Proactive"];
  const inOrder = (a: Task, b: Task) =>
    kindOrder.indexOf(a.when_shown) - kindOrder.indexOf(b.when_shown) || a.step - b.step;

  const laneOf = (task: Task): LaneKey | null =>
    RULES.lanes.find((lane) => (lane.categories as readonly string[]).includes(taskCode(task)))?.key ?? null;
  const caregiverNames = caregivers.map((person) => person.name);
  const ownerOf = (lane: LaneKey | null) => {
    const owner = lane ? choices.owners?.[lane] : undefined;
    return shared && owner && caregiverNames.includes(owner) ? owner : null;
  };
  const theirWordsFor = (task: Task) =>
    content.questions
      .filter((q) => q.who_answers === WHO.lovedOne && q.links.includes(task.id) && lovedOne?.answers[q.id])
      .map((q) => ({ question: q, answer: lovedOne!.answers[q.id] }));

  const wrap = (task: Task): PlanTask => {
    const lane = laneOf(task);
    const mark = marks[task.id];
    return { task, state: mark ?? "waiting", lane, owner: ownerOf(lane), theirWords: theirWordsFor(task) };
  };

  const relevant = content.tasks.filter((task) => task.id !== RULES.outsideReview && triggered(task));
  const today = relevant.filter((task) => task.when_shown === "Today").map(wrap); // R10
  const thisWeek = relevant.filter((task) => task.when_shown === "This week").map(wrap);
  const routine = relevant.filter((task) => task.when_shown !== "Today" && task.when_shown !== "This week");

  // R13: the missing signing documents lead when memory is changing or there is a diagnosis.
  const legalGapTasks = content.questions
    .filter((q) => (RULES.legalFloorQuestions as readonly string[]).includes(q.id) && concernIds.has(q.id))
    .flatMap((q) => q.links.filter((link) => link.startsWith("T-")));
  const memoryChanging = (levelByCode.get(RULES.memoryCategory) ?? "Steady") !== "Steady" || memoryDiagnosis;
  const firstTaskIds = new Set(crisisMode || !memoryChanging ? [] : legalGapTasks);
  const firstTasks = routine.filter((task) => firstTaskIds.has(task.id)).map(wrap);

  const groupFor = (code: string): PlanGroup => {
    const mine = routine.filter((task) => taskCode(task) === code);
    const kept = mine.filter((task) => !firstTaskIds.has(task.id));
    return {
      code,
      name: nameByCode.get(code) ?? code,
      tasks: kept.sort(inOrder).map(wrap),
      movedUp: mine.length > 0 && kept.length === 0,
    };
  };

  let focus: PlanGroup[] = [];
  let later: PlanGroup[] = [];
  let caregiver: PlanGroup | null = null;
  let crisisKit: PlanTask[] = [];

  if (crisisMode) {
    // R18: only Today tasks, the crisis kit and the tasks that always apply in a crisis.
    const always = content.tasks.filter((task) => (RULES.crisisAlways as readonly string[]).includes(task.id) && !hidden.has(task.id));
    const kit = content.tasks
      .filter((task) => task.crisis_kit === "Yes" && !always.includes(task) && (triggered(task) || unknown(task)))
      .filter((task) => task.when_shown !== "Today" && task.when_shown !== "This week")
      .sort(
        (a, b) =>
          (RULES.rankOrder as readonly string[]).indexOf(taskCode(a)) - (RULES.rankOrder as readonly string[]).indexOf(taskCode(b)) ||
          a.step - b.step,
      );
    crisisKit = [...always, ...kit].map(wrap);
  } else {
    focus = analysis.top3Codes.map(groupFor); // R15
    if (evaluation.show_caregiver_item) caregiver = groupFor(RULES.caregiverCategory); // R14
    const shown = new Set([...analysis.top3Codes, ...(caregiver ? [RULES.caregiverCategory] : [])]);
    later = [...RULES.rankOrder, RULES.caregiverCategory]
      .filter((code) => !shown.has(code))
      .map(groupFor)
      .filter((group) => group.tasks.length > 0);
  }

  // Tasks set aside come out of their groups, so the next one can open.
  const skipped: PlanTask[] = [];
  const withoutSkipped = (tasks: PlanTask[]) =>
    tasks.filter((item) => {
      if (item.state === "skipped") skipped.push(item);
      return item.state !== "skipped";
    });
  const todayNow = withoutSkipped(today);
  const thisWeekNow = withoutSkipped(thisWeek);
  const firstNow = withoutSkipped(firstTasks);
  const kitNow = withoutSkipped(crisisKit);
  focus = focus.map((group) => ({ ...group, tasks: withoutSkipped(group.tasks) }));
  if (caregiver) caregiver = { ...caregiver, tasks: withoutSkipped(caregiver.tasks) };
  later = later.map((group) => ({ ...group, tasks: withoutSkipped(group.tasks) })).filter((group) => group.tasks.length > 0);

  // R28 to R30: how much is open at once.
  const waitingIn = (tasks: PlanTask[]) => tasks.filter((item) => item.state === "waiting");
  const mainGroups = crisisMode ? [kitNow] : [firstNow, ...focus.map((group) => group.tasks), ...(caregiver ? [caregiver.tasks] : [])];
  const open = (items: PlanTask[]) => items.forEach((item) => (item.state = "open"));
  if (pace === "gentle") {
    // One job at a time: urgent first, then the first step of each group, then whatever is left.
    const firsts = mainGroups.map((tasks) => waitingIn(tasks)[0]).filter(Boolean);
    const queue = [...waitingIn(todayNow), ...waitingIn(thisWeekNow), ...firsts, ...mainGroups.flatMap(waitingIn)];
    open(queue.slice(0, 1));
  } else {
    open(waitingIn(todayNow));
    open(waitingIn(thisWeekNow));
    for (const tasks of mainGroups) open(pace === "fast" ? waitingIn(tasks) : waitingIn(tasks).slice(0, 1));
  }

  // R41: the outside review, once the first step of each top-three category is done.
  const firstStepsDone =
    !crisisMode && [firstNow, ...focus.map((group) => group.tasks)].every((tasks) => tasks.length === 0 || tasks[0].state === "done");
  const reviewTask = content.tasks.find((task) => task.id === RULES.outsideReview);
  let review: PlanTask | null = null;
  if (firstStepsDone && reviewTask && marks[reviewTask.id] !== "skipped") {
    review = wrap(reviewTask);
    if (review.state === "waiting" && (pace !== "gentle" || [...todayNow, ...thisWeekNow, ...mainGroups.flat()].every((item) => item.state !== "open"))) {
      review.state = "open";
    }
  }

  // Readiness: of the things this family needs, how many are in place. Never shown as risk.
  const readiness = [...RULES.rankOrder, RULES.caregiverCategory]
    .filter((code) => nameByCode.has(code))
    .map((code) => {
      const mine = relevant.filter((task) => taskCode(task) === code);
      return { code, name: nameByCode.get(code)!, total: mine.length, done: mine.filter((task) => marks[task.id] === "done").length };
    });

  const everything = [...todayNow, ...thisWeekNow, ...mainGroups.flat(), ...(review ? [review] : [])];
  return {
    stage: evaluation.stage,
    crisisMode,
    settled,
    today: todayNow,
    thisWeek: thisWeekNow,
    firstTasks: firstNow,
    crisisKit: kitNow,
    focus,
    caregiver,
    later,
    skipped,
    review,
    readiness,
    done: readiness.reduce((sum, row) => sum + row.done, 0),
    total: readiness.reduce((sum, row) => sum + row.total, 0),
    pace,
    shared,
    lanes: shared
      ? RULES.lanes.map((lane) => ({ key: lane.key, owner: lane.key === "shared" ? null : ownerOf(lane.key) }))
      : [],
    caregiverNames,
    decideWithThem: lovedOne?.answers[RULES.decidesThemselves.question] === RULES.decidesThemselves.answer,
    openCount: everything.filter((item) => item.state === "open").length,
  };
}
