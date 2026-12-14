import type { Content, Resource } from "@/lib/content/types";
import { RULES } from "@/lib/rules/config";
import { analyze } from "@/lib/rules/engine";
import type { FamilyInput } from "@/lib/rules/types";

export interface HelpView {
  /** Resources that match what this family is working on, in the sheet's order. */
  forYou: Resource[];
  /** Everything else, grouped by the sheet's "Kind" column. */
  rest: { kind: string; resources: Resource[] }[];
}

/**
 * Where to send a family for help. It links out to national locators and never keeps a directory of
 * its own. A resource is "for you" when it covers one of the family's top three categories, or
 * caregiver support when a caregiver feels overwhelmed.
 */
export function buildHelp(family: FamilyInput, content: Content): HelpView {
  const analysis = analyze(family, content);
  const working = new Set([
    ...analysis.top3Codes.filter((code) => (analysis.levelByCode.get(code) ?? "Steady") !== "Steady"),
    ...(analysis.evaluation.show_caregiver_item ? [RULES.caregiverCategory] : []),
  ]);
  const ordered = [...content.resources].sort((a, b) => a.order - b.order);
  const forYou = ordered.filter((resource) => resource.categories.some((code) => working.has(code)));
  const others = ordered.filter((resource) => !forYou.includes(resource));
  const kinds = [...new Set(others.map((resource) => resource.kind))];
  return { forYou, rest: kinds.map((kind) => ({ kind, resources: others.filter((resource) => resource.kind === kind) })) };
}
