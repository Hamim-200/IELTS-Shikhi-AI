"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

// The letter board of Word Guess, like the boards in an airport: each letter turns over until it is right.

export type Tone = "plain" | "right" | "wrong" | "extra" | "missing" | "next";
export type Flap = { letter: string; tone?: Tone; /** Small letter below: what it should be. */ fix?: string };

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const TICK = 55;

const tones: Record<Tone, string> = {
  plain: "bg-[#18264d] text-[#ffc861]",
  right: "bg-emerald-600 text-white",
  wrong: "bg-rose-600 text-white",
  extra: "bg-rose-600/50 text-white line-through",
  missing: "bg-highlight/25 text-white outline-2 -outline-offset-2 outline-dashed outline-highlight",
  next: "bg-[#18264d] text-white outline-2 -outline-offset-2 outline-highlight",
};

type Props = {
  flaps: Flap[];
  /** Turn through other letters first, one place after another. Without it a letter turns once. */
  roll?: boolean;
  className?: string;
};

/** Only the picture. The caller gives the text for screen readers. */
export function FlapBoard({ flaps, roll, className }: Props) {
  return (
    <div
      aria-hidden="true"
      className={cn("mx-auto grid w-fit max-w-full gap-1 rounded-2xl bg-[#080f22] p-2 shadow-[inset_0_2px_12px_rgb(0_0_0/0.6),0_1px_0_rgb(255_255_255/0.12)] sm:gap-1.5 sm:p-3", className)}
      style={{ gridTemplateColumns: `repeat(${flaps.length}, minmax(0, 4.5rem))` }}
    >
      {flaps.map((flap, i) => (
        <div key={i} className="w-[4.5rem] max-w-full">
          <FlapLetter {...flap} turns={roll && flap.letter ? 4 + i * 3 : 0} />
          {flap.fix && <p className="mt-1 text-center font-accent text-xl font-bold leading-none text-emerald-300">{flap.fix}</p>}
        </div>
      ))}
    </div>
  );
}

function FlapLetter({ letter, tone = "plain", turns }: Flap & { turns: number }) {
  const still = useReducedMotion();
  const [turning, setTurning] = useState<string | null>(null);

  useEffect(() => {
    if (!turns || still) return;
    let left = turns;
    const timer = setInterval(() => {
      left--;
      setTurning(left > 0 ? LETTERS[(LETTERS.indexOf(letter) + 26 * 5 - left * 5) % 26] : null);
      if (left <= 0) clearInterval(timer);
    }, TICK);
    return () => {
      clearInterval(timer);
      setTurning(null);
    };
  }, [letter, turns, still]);

  const shown = turning ?? letter;
  return (
    <span className="@container relative block aspect-[3/4] overflow-hidden rounded-md sm:rounded-lg">
      <span
        key={shown}
        className={cn("flex size-full origin-top animate-flap items-center justify-center rounded-[inherit] font-accent text-[92cqw] font-bold uppercase leading-none", tones[turning ? "plain" : tone])}
      >
        {shown}
      </span>
      <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-[#080f22]/80" />
    </span>
  );
}
