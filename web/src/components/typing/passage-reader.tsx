"use client";

import { useState } from "react";
import { BookOpen, Languages } from "lucide-react";
import { gamesCopy } from "@/content/typing-games";
import type { TypingExercise } from "@/lib/games/typing/types";

// Step 1 of Read & Type and Write Your Own: the passage, with its key words and Bangla beside it.

type Props = {
  exercise: Pick<TypingExercise, "title" | "passage" | "passageBn" | "keyWords">;
  /** For example "Passage 2 of 5". */
  label?: string;
};

/** The passage with the key words shown in bold. */
function highlight(passage: string, words: string[]) {
  const list = words.map((word) => word.trim()).filter(Boolean).sort((a, b) => b.length - a.length);
  if (!list.length) return [passage];
  const escaped = list.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(`\\b(${escaped.join("|")})\\b`, "gi");
  return passage.split(pattern).map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="rounded bg-highlight/40 px-0.5 font-semibold text-foreground">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function PassageReader({ exercise, label }: Props) {
  const [showBangla, setShowBangla] = useState(false);
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <section className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
        {label && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{label}</p>}
        <h2 className="mt-1 font-heading text-2xl font-bold text-foreground">{exercise.title}</h2>
        <p className="mt-4 text-lg leading-relaxed text-foreground/90">{highlight(exercise.passage, exercise.keyWords.map((item) => item.word))}</p>
        {exercise.passageBn && (
          <>
            <button
              type="button"
              onClick={() => setShowBangla((value) => !value)}
              aria-expanded={showBangla}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Languages aria-hidden="true" className="size-4 text-primary" />
              {showBangla ? gamesCopy.hideBangla : gamesCopy.showBangla}
            </button>
            {showBangla && (
              <p lang="bn" className="mt-3 rounded-2xl bg-secondary p-4 leading-relaxed text-secondary-foreground">
                {exercise.passageBn}
              </p>
            )}
          </>
        )}
      </section>

      {exercise.keyWords.length > 0 && (
        <aside className="rounded-3xl border border-border bg-card p-6 shadow-soft">
          <h3 className="flex items-center gap-2 font-heading font-bold text-foreground">
            <BookOpen aria-hidden="true" className="size-4 text-primary" />
            {gamesCopy.keyWords}
          </h3>
          <ul className="mt-3 divide-y divide-border">
            {exercise.keyWords.map((item) => (
              <li key={item.word} className="flex items-baseline justify-between gap-3 py-2.5">
                <span className="font-semibold text-foreground">{item.word}</span>
                <span lang="bn" className="text-right text-muted-foreground">
                  {item.meaningBn}
                </span>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}
