import Link from "next/link";

const pages = [
  { href: "/assessment", label: "Questions" },
  { href: "/reveal", label: "Side by side" },
  { href: "/plan", label: "Plan" },
];

export function SiteHeader() {
  return (
    <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4">
      <Link href="/" className="text-base font-bold tracking-tight">
        Elder care app
      </Link>
      <nav aria-label="Preview pages" className="flex gap-4 text-sm font-semibold text-ink-soft">
        {pages.map((page) => (
          <Link key={page.href} href={page.href} className="underline-offset-4 hover:underline">
            {page.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
