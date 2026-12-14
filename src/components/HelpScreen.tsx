import { say } from "@/lib/content";
import type { Resource } from "@/lib/content";
import type { HelpView } from "@/lib/help/build";

function ResourceItem({ resource }: { resource: Resource }) {
  return (
    <li className="flex flex-col gap-1 py-3.5">
      <a href={resource.link} target="_blank" rel="noreferrer" className="text-lg leading-snug font-bold underline underline-offset-4">
        {resource.name}
      </a>
      <p className="leading-snug text-ink-soft">{resource.helps_with}</p>
      {resource.phone && (
        <a href={`tel:+1${resource.phone.replace(/\D/g, "")}`} className="self-start font-bold underline underline-offset-4">
          {resource.phone}
        </a>
      )}
    </li>
  );
}

/** Where to turn for help. Links out to national organisations; the app keeps no directory of its own. */
export function HelpScreen({ view }: { view: HelpView }) {
  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl leading-tight font-bold">{say("help.title")}</h1>
        <p className="text-lg leading-relaxed">{say("help.body")}</p>
        <p className="text-ink-soft">{say("help.local_note")}</p>
      </header>

      {view.forYou.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-2xl leading-tight font-bold">{say("help.for_you.title")}</h2>
          <ul className="divide-y divide-line rounded-2xl bg-paper px-4">
            {view.forYou.map((resource) => (
              <ResourceItem key={resource.name} resource={resource} />
            ))}
          </ul>
        </section>
      )}

      {view.rest.length > 0 && (
        <section className="flex flex-col gap-5">
          {view.forYou.length > 0 && <h2 className="text-2xl leading-tight font-bold">{say("help.all.title")}</h2>}
          {view.rest.map((group) => (
            <div key={group.kind} className="flex flex-col gap-1">
              <h3 className="text-lg font-bold">{group.kind}</h3>
              <ul className="divide-y divide-line rounded-2xl border border-line px-4">
                {group.resources.map((resource) => (
                  <ResourceItem key={resource.name} resource={resource} />
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
