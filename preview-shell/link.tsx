import type { AnchorHTMLAttributes } from "react";

// Stands in for Next.js links in the shareable preview, where pages are switched by the part of the
// address after "#" (for example #plan) because the whole app is one file.
export default function Link({ href, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a href={`#${href.replace(/^\//, "") || "home"}`} {...rest} />;
}
