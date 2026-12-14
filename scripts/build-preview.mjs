// Packs the app into one shareable file: preview-dist/index.html.
// Usage: npm run preview:build
//
// This is for showing the screens to a tester before real hosting exists. It has no server and no
// database: everything a tester does stays in their own browser tab.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const out = `${root}preview-dist`;
mkdirSync(out, { recursive: true });

// 1. The styles, compiled by Tailwind from the same file the real app uses.
execFileSync("npx", ["@tailwindcss/cli", "-i", "src/app/globals.css", "-o", `${out}/tailwind.css`, "--minify"], {
  cwd: root,
  stdio: ["ignore", "ignore", "inherit"],
});

// 2. The screens and the typeface, bundled into one script and one stylesheet.
await build({
  absWorkingDir: root,
  entryPoints: ["preview-shell/main.tsx"],
  outfile: `${out}/app.js`,
  bundle: true,
  minify: true,
  format: "iife",
  jsx: "automatic",
  target: "es2020",
  alias: { "next/link": "./preview-shell/link.tsx" },
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_SHARED_PREVIEW": '"1"' },
  loader: { ".woff2": "dataurl", ".woff": "dataurl" },
  logLevel: "error",
});

const fontCss = readFileSync(`${out}/app.css`, "utf8"); // the typeface, with its files inlined
const css = readFileSync(`${out}/tailwind.css`, "utf8");
// Text that would end or confuse an inline script is escaped, so the page parses the same everywhere.
const js = readFileSync(`${out}/app.js`, "utf8")
  .replaceAll("</script", "<\\/script")
  .replaceAll("<script", "<\\script")
  .replaceAll("<!--", "<\\!--");

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Elder care app preview</title>
<meta name="claude:search" content="A preview of an elder care planning app for families. Answer questions about an aging parent, see siblings' answers side by side, and get one shared plan. Runs on sample families; nothing is saved.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${fontCss}${css}</style>
</head>
<body class="min-h-dvh antialiased">
<div id="root"></div>
<script>${js}</script>
</body>
</html>
`;
writeFileSync(`${out}/index.html`, html);
console.log(`preview-dist/index.html written (${Math.round(html.length / 1024)} KB)`);
