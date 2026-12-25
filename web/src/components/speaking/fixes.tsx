"use client";

import { Volume2 } from "lucide-react";
import { say } from "@/components/learning/lesson/sound";
import type { Fix, SoundTip } from "@/lib/speaking/types";

// Corrections, shown the same way in a talk and in a report. They take the colours of the page around them.

export function HearButton({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <button type="button" onClick={() => say(text)} aria-label={`Hear: ${text}`} className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-current/25 px-2.5 text-xs font-semibold outline-none hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-current">
      <Volume2 aria-hidden="true" className="size-3.5" />{children ?? "Hear it"}
    </button>
  );
}

export function FixList({ fixes, bad, good }: { fixes: Fix[]; /** Text colours for the wrong and right words. */ bad: string; good: string }) {
  return (
    <ul className="space-y-4">
      {fixes.map((fix, i) => (
        <li key={i}>
          <p lang="en" className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="sr-only">You said:</span><s className={bad}>{fix.said}</s>
            <span aria-hidden="true">→</span>
            <span className="sr-only">Better:</span><strong className={good}>{fix.better}</strong>
            <HearButton text={fix.better} />
          </p>
          <p lang="bn" className="mt-1 text-sm opacity-90">{fix.whyBn}</p>
          <p className="text-sm opacity-75">{fix.why}</p>
        </li>
      ))}
    </ul>
  );
}

export function SoundList({ sounds }: { sounds: SoundTip[] }) {
  return (
    <ul className="space-y-3">
      {sounds.map((item, i) => (
        <li key={i}>
          <p className="flex flex-wrap items-center gap-2 font-semibold"><span lang="en">{item.word}</span><HearButton text={item.word} /></p>
          <p lang="bn" className="mt-1 text-sm opacity-90">{item.tipBn}</p>
          <p className="text-sm opacity-75">{item.tip}</p>
        </li>
      ))}
    </ul>
  );
}
