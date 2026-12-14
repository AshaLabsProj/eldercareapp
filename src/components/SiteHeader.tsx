import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="flex items-center justify-between py-4">
      <Link href="/" className="text-base font-bold tracking-tight">
        Elder care app
      </Link>
    </header>
  );
}
