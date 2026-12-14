"use client";

import Link from "next/link";
import { useMemo } from "react";

import { content } from "@/lib/content";
import { usePreviewFamily } from "@/lib/preview/useFamily";
import { buildReveal } from "@/lib/reveal/build";

import { FamilyPicker } from "./FamilyPicker";
import { RevealScreen } from "./RevealScreen";

/** PREVIEW ONLY: the side-by-side view for a sample family, or for your own preview answers. */
export function RevealExplorer() {
  const { id, family, options, choose } = usePreviewFamily();
  const view = useMemo(() => buildReveal(family, content), [family]);

  return (
    <div className="flex flex-col gap-8">
      <FamilyPicker id={id} options={options} onChoose={choose} />
      <RevealScreen view={view} />
      <Link href="/plan" className="rounded-2xl bg-marigold px-5 py-4 text-center text-lg font-bold active:translate-y-px">
        See the plan that follows
      </Link>
    </div>
  );
}
