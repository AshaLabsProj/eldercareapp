import Link from "next/link";

const pages = [
  { href: "/assessment", label: "The questions" },
  { href: "/reveal", label: "Side by side" },
  { href: "/plan", label: "The plan" },
  { href: "/documents", label: "Where the papers are" },
  { href: "/summary", label: "Summary for a visit" },
  { href: "/help", label: "People who can help" },
];

export function SiteHeader() {
  return (
    <header className="relative flex items-center justify-between py-4 print:hidden">
      <Link href="/" className="text-base font-bold tracking-tight">
        Elder care app
      </Link>
      <details className="group">
        <summary className="cursor-pointer list-none rounded-xl border border-line bg-paper px-3 py-1.5 text-sm font-semibold [&::-webkit-details-marker]:hidden">
          Menu
        </summary>
        <nav aria-label="Pages" className="absolute right-0 z-10 mt-2 flex w-64 flex-col rounded-2xl border border-line bg-paper p-2 shadow-lg shadow-ink/10">
          {pages.map((page) => (
            <Link key={page.href} href={page.href} className="rounded-xl px-3 py-2.5 font-semibold hover:bg-mist">
              {page.label}
            </Link>
          ))}
        </nav>
      </details>
    </header>
  );
}
