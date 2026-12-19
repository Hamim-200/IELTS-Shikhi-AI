"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Keyboard, Timer } from "lucide-react";
import { toast } from "sonner";
import { gamesCopy } from "@/content/typing-games";
import { wordIndexAt } from "@/lib/games/typing/text";
import type { TypingRoundInput } from "@/lib/games/typing/types";
import { cn } from "@/lib/utils";

// The typing box used by every typing mode.
// Green = right, red = wrong, grey = still to type. Backspace works. Paste is off.
// The clock starts at the first key. The round ends at the last character or when time runs out.

type Props = {
  target: string;
  /** Speed Challenge: stop after this many seconds. */
  timeLimitSec?: number;
  /** Tells the parent which word the student is on (Vocabulary Challenge shows its meaning). */
  onWordChange?: (wordIndex: number) => void;
  onFinish: (round: TypingRoundInput) => void;
  /** Stop accepting keys, for example while the round is being saved. */
  disabled?: boolean;
};

function formatTime(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function TypingEngine({ target, timeLimitSec, onWordChange, onFinish, disabled }: Props) {
  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [finished, setFinished] = useState(false);
  const [focused, setFocused] = useState(false);
  const [counters, setCounters] = useState({ keystrokes: 0, errors: 0 });
  // The clock reads the latest numbers from refs, so it doesn't restart on every key.
  const countersRef = useRef(counters);
  const finishedRef = useRef(false);
  const trouble = useRef<number[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);

  // Each word with the space after it, and where it starts in the text.
  const words = useMemo(() => {
    const parts = target.split(" ");
    const result: { text: string; start: number }[] = [];
    let start = 0;
    for (let i = 0; i < parts.length; i++) {
      const text = i < parts.length - 1 ? `${parts[i]} ` : parts[i];
      result.push({ text, start });
      start += text.length;
    }
    return result;
  }, [target]);

  const elapsed = startedAt ? now - startedAt : 0;
  const limitMs = timeLimitSec ? timeLimitSec * 1000 : null;

  function finish(finalTyped: string, durationMs: number) {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setFinished(true);
    onFinish({
      typed: finalTyped,
      durationMs: Math.max(1000, Math.round(durationMs)),
      keystrokes: countersRef.current.keystrokes,
      errorKeystrokes: countersRef.current.errors,
      troubleWords: trouble.current.slice(0, 2000),
    });
  }

  // Clock: ticks while the round runs, and ends a timed round.
  useEffect(() => {
    if (!startedAt || finished) return;
    const id = window.setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (limitMs && time - startedAt >= limitMs) {
        window.clearInterval(id);
        finish(inputRef.current?.value ?? "", limitMs);
      }
    }, 200);
    return () => window.clearInterval(id);
    // finish only uses refs, so it is safe to leave out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startedAt, finished, limitMs]);

  // Keep the caret in view in long texts.
  useEffect(() => {
    caretRef.current?.scrollIntoView({ block: "nearest" });
  }, [typed.length]);

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    if (finishedRef.current || disabled) return;
    const value = event.target.value.replace(/\n/g, "").slice(0, target.length);
    const time = Date.now();
    if (!startedAt && value.length > 0) {
      setStartedAt(time);
      setNow(time);
    }

    // New characters: count each key, and remember the word if the key was wrong.
    let { keystrokes, errors } = countersRef.current;
    if (value.length > typed.length) {
      for (let i = typed.length; i < value.length; i++) {
        keystrokes++;
        if (value[i] !== target[i]) {
          errors++;
          trouble.current.push(wordIndexAt(target, i));
        }
      }
      countersRef.current = { keystrokes, errors };
      setCounters({ keystrokes, errors });
    }
    setTyped(value);
    onWordChange?.(wordIndexAt(target, value.length));

    if (value.length === target.length) finish(value, time - (startedAt ?? time));
  }

  const correct = [...typed].filter((char, i) => char === target[i]).length;
  const minutes = elapsed / 60_000;
  const wpm = minutes > 0.05 ? Math.round(correct / 5 / minutes) : 0;
  const accuracy = counters.keystrokes ? Math.round(((counters.keystrokes - counters.errors) / counters.keystrokes) * 100) : 100;
  const progress = Math.round((typed.length / target.length) * 100);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Stat label={limitMs ? "Time left" : "Time"} value={formatTime(limitMs ? limitMs - elapsed : elapsed)} icon />
        <Stat label="Speed" value={`${wpm} WPM`} />
        <Stat label="Accuracy" value={`${accuracy}%`} tone={accuracy >= 95 ? "good" : accuracy >= 80 ? "ok" : "bad"} />
        <Stat label="Mistakes" value={String(counters.errors)} />
        <div className="ml-auto h-2 w-full overflow-hidden rounded-full bg-muted sm:w-40" aria-hidden="true">
          <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div
        className={cn(
          "relative max-h-72 cursor-text overflow-y-auto rounded-2xl border bg-card p-5 font-mono text-lg leading-[2.1rem] shadow-soft transition-colors sm:p-6 sm:text-xl",
          focused ? "border-primary/50 ring-4 ring-primary/10" : "border-border",
        )}
        onClick={() => inputRef.current?.focus()}
      >
        <p aria-hidden="true" className="select-none break-words">
          {words.map((word, wordIndex) => (
            <span key={wordIndex} className="inline-block whitespace-pre">
              {[...word.text].map((char, i) => {
                const index = word.start + i;
                const typedChar = typed[index];
                const isCaret = index === typed.length && !finished;
                return (
                  <span
                    key={i}
                    ref={isCaret ? caretRef : undefined}
                    className={cn(
                      "relative",
                      typedChar === undefined && "text-muted-foreground/60",
                      typedChar !== undefined && typedChar === char && "text-foreground",
                      typedChar !== undefined && typedChar !== char && "rounded-sm bg-destructive/15 text-destructive",
                      isCaret && "before:absolute before:-left-px before:top-1 before:h-[1.6rem] before:w-0.5 before:animate-pulse before:rounded before:bg-primary",
                    )}
                  >
                    {typedChar !== undefined && typedChar !== char && char === " " ? "·" : char}
                  </span>
                );
              })}
            </span>
          ))}
        </p>
        {!focused && !finished && (
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-card/70 backdrop-blur-[2px]">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-card">
              <Keyboard aria-hidden="true" className="size-4" />
              {typed.length ? "Click to continue typing" : "Click here and start typing"}
            </span>
          </div>
        )}
        <textarea
          ref={inputRef}
          value={typed}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onPaste={(event) => {
            event.preventDefault();
            toast.info(gamesCopy.pasteBlocked, { id: "paste-blocked" });
          }}
          onDrop={(event) => event.preventDefault()}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault();
          }}
          disabled={finished || disabled}
          aria-label="Type the text shown above"
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="absolute inset-0 h-full w-full resize-none opacity-0"
        />
      </div>
      <p className="sr-only" aria-live="polite">
        {finished ? "Round finished." : ""}
      </p>
      {/* Screen readers get the text to type as plain text. */}
      <p className="sr-only">Text to type: {target}</p>
    </div>
  );
}

function Stat({ label, value, tone, icon }: { label: string; value: string; tone?: "good" | "ok" | "bad"; icon?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1">
      {icon && <Timer aria-hidden="true" className="size-3.5 text-primary" />}
      <span className="text-muted-foreground">{label}</span>
      <span
        className={cn(
          "font-semibold tabular-nums text-foreground",
          tone === "good" && "text-success",
          tone === "ok" && "text-warning",
          tone === "bad" && "text-destructive",
        )}
      >
        {value}
      </span>
    </span>
  );
}
