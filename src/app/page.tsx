import { content } from "@/lib/content";

// Milestone 0 home page: proves the app runs on a phone-sized screen and that
// the content sheet loads. The assessment itself starts in Milestone 1.
export default function Home() {
  const loaded = [
    { label: "Questions", count: content.questions.length },
    { label: "Rules", count: content.rules.length },
    { label: "Tasks", count: content.tasks.length },
    { label: "Documents", count: content.documents.length },
  ];

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-3">
        <p className="text-sm font-medium tracking-wide text-[#3d6b66]">Elder care app</p>
        <h1 className="text-3xl leading-tight font-semibold">Get everyone on the same page, then take it one step at a time.</h1>
        <p className="text-base leading-relaxed text-[#465957]">
          Each person answers on their own. Then you see the answers side by side, and one shared plan follows.
        </p>
      </header>

      <section aria-labelledby="status" className="rounded-2xl border border-[#d9d2c3] bg-white p-5">
        <h2 id="status" className="text-sm font-semibold text-[#3d6b66]">
          Build status: foundation in place
        </h2>
        <p className="mt-1 text-sm text-[#465957]">The content sheet is loaded and checked.</p>
        <dl className="mt-4 grid grid-cols-2 gap-3">
          {loaded.map((item) => (
            <div key={item.label} className="rounded-xl bg-[#f7f4ee] px-4 py-3">
              <dt className="text-sm text-[#465957]">{item.label}</dt>
              <dd className="text-2xl font-semibold tabular-nums">{item.count}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="text-sm text-[#465957]">Next: the shared assessment and the side-by-side view.</p>
    </main>
  );
}
