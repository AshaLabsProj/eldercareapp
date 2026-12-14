import "@fontsource-variable/atkinson-hyperlegible-next";

import { useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";

import AssessmentPage from "../src/app/assessment/page";
import DocumentsPage from "../src/app/documents/page";
import HelpPage from "../src/app/help/page";
import HomePage from "../src/app/page";
import PlanPage from "../src/app/plan/page";
import RevealPage from "../src/app/reveal/page";
import SummaryPage from "../src/app/summary/page";

// The shareable preview: the same screens as the real app, packed into one file with no server.
// Built by scripts/build-preview.mjs. Nothing here is used by the real app.

const pages: Record<string, () => React.ReactNode> = {
  home: HomePage,
  assessment: AssessmentPage,
  reveal: RevealPage,
  plan: PlanPage,
  documents: DocumentsPage,
  summary: SummaryPage,
  help: HelpPage,
};

function subscribe(onChange: () => void) {
  const changed = () => {
    window.scrollTo(0, 0);
    onChange();
  };
  window.addEventListener("hashchange", changed);
  return () => window.removeEventListener("hashchange", changed);
}

function App() {
  const name = useSyncExternalStore(subscribe, () => window.location.hash.replace("#", ""));
  const Page = pages[name] ?? HomePage;
  return <Page key={name} />;
}

createRoot(document.getElementById("root")!).render(<App />);
