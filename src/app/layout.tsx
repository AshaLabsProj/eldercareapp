import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Elder care app",
  description: "Get the family on the same page about a parent's care, then work through one shared plan.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f4ee",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-[#f7f4ee] text-[#1d2b2a] antialiased">{children}</body>
    </html>
  );
}
