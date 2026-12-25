"use client";

import { useState } from "react";
import { motion, useAnimationControls, useReducedMotion } from "motion/react";
import { Check, RotateCcw, Volume2, X } from "lucide-react";
import { Arrive, Line } from "@/components/learning/lesson/rich-text";
import { chime, say } from "@/components/learning/lesson/sound";
import { plainText } from "@/lib/learning/rich-text";
import { shuffle, type Pair } from "@/lib/learning/lesson-steps";
import type { Mistake } from "@/lib/learning/types";
import { cn } from "@/lib/utils";

// The small games inside a lesson. Each one calls onSolved when the learner gets it right.

const tile =
  "rounded-2xl border px-4 py-3 text-left font-medium outline-none transition-[background-color,border-color,opacity] focus-visible:ring-2 focus-visible:ring-white disabled:cursor-default";
const idle = "border-white/15 bg-white/[0.07] hover:border-soft-blue hover:bg-white/[0.12]";
const good = "border-emerald-300/70 bg-emerald-400/20";
const wrongStyle = "border-rose-300/70 bg-rose-400/20";

/** Shakes something from side to side after a wrong try. */
export function useShake() {
  const controls = useAnimationControls();
  const still = useReducedMotion();
  return { controls, shake: () => void (still || controls.start({ x: [0, -9, 9, -6, 6, 0], transition: { duration: 0.4 } })) };
}

export function FlipCards({ pairs }: { pairs: Pair[] }) {
  const [open, setOpen] = useState<number[]>([]);
  const all = open.length === pairs.length;
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3 text-sm text-white/70">
        <span>Tap a card to turn it over.</span>
        <button type="button" onClick={() => setOpen(all ? [] : pairs.map((_, index) => index))} className="rounded font-semibold text-soft-blue outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white">
          {all ? "Turn all back" : "Turn all over"}
        </button>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {pairs.map((pair, index) => {
          const flipped = open.includes(index);
          return (
            <Arrive key={index} as="li" order={index} className="perspective-distant">
              <button
                type="button"
                aria-expanded={flipped}
                onClick={() => {
                  chime("tap");
                  setOpen((list) => (flipped ? list.filter((item) => item !== index) : [...list, index]));
                }}
                className={cn("grid h-full min-h-28 w-full rounded-2xl text-left outline-none transition-transform duration-500 transform-3d focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none", flipped ? "rotate-y-180" : "hover:-translate-y-1")}
              >
                <span aria-hidden={flipped} className="col-start-1 row-start-1 grid place-items-center rounded-2xl border border-white/15 bg-linear-to-br from-royal to-[#3158c8] p-4 text-center font-heading text-lg font-bold backface-hidden">
                  <span>{plainText(pair.term)}</span>
                </span>
                <span aria-hidden={!flipped} className="col-start-1 row-start-1 grid rotate-y-180 content-center gap-1 rounded-2xl border border-highlight/50 bg-[#1b2b5c] p-4 backface-hidden">
                  <span className="text-xs font-semibold text-white/60">{plainText(pair.term)}</span>
                  <span><Line text={pair.meaning} /></span>
                </span>
              </button>
            </Arrive>
          );
        })}
      </ul>
    </div>
  );
}

export function MatchGame({ pairs, seed, onSolved }: { pairs: Pair[]; seed: string; onSolved: () => void }) {
  const [right] = useState(() => shuffle(pairs.map((_, index) => index), seed));
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const [miss, setMiss] = useState<number | null>(null);
  const { controls, shake } = useShake();

  function choose(index: number) {
    if (picked === null) return;
    if (index === picked) {
      const next = [...done, index];
      setDone(next);
      setPicked(null);
      setMiss(null);
      chime(next.length === pairs.length ? "done" : "right");
      if (next.length === pairs.length) onSolved();
    } else {
      setMiss(index);
      chime("wrong");
      shake();
    }
  }

  return (
    <div>
      <p role="status" className="mb-4 text-white/70">
        {done.length === pairs.length ? "All matched!" : miss !== null ? "Not that one. Try another." : picked === null ? "Tap something on the left, then its partner on the right." : "Now tap its partner."}
      </p>
      <motion.div animate={controls} className="grid grid-cols-[2fr_3fr] gap-3">
        <ul className="space-y-3">
          {pairs.map((pair, index) => (
            <li key={index}>
              <button type="button" disabled={done.includes(index)} aria-pressed={picked === index} onClick={() => { chime("tap"); setPicked(index); setMiss(null); }} className={cn(tile, "h-full min-h-14 w-full text-sm sm:text-base", done.includes(index) ? good : picked === index ? "border-highlight bg-highlight/20" : idle)}>
                {plainText(pair.term)}
              </button>
            </li>
          ))}
        </ul>
        <ul className="space-y-3">
          {right.map((index) => (
            <li key={index}>
              <button type="button" disabled={done.includes(index) || picked === null} onClick={() => choose(index)} className={cn(tile, "h-full min-h-14 w-full text-sm sm:text-base", done.includes(index) ? good : miss === index ? wrongStyle : idle)}>
                {plainText(pairs[index].meaning)}
              </button>
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}

export function SpotGame({ mistake, betterFirst, onSolved }: { mistake: Mistake; betterFirst: boolean; onSolved: () => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const { controls, shake } = useShake();
  const options = betterFirst ? [mistake.right, mistake.wrong] : [mistake.wrong, mistake.right];
  const right = picked === mistake.right;
  return (
    <div className="space-y-4">
      <motion.div animate={controls} className="grid gap-3 sm:grid-cols-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            disabled={picked !== null}
            onClick={() => {
              setPicked(option);
              chime(option === mistake.right ? "right" : "wrong");
              if (option !== mistake.right) shake();
              onSolved();
            }}
            className={cn(tile, "flex min-h-24 items-center gap-3 text-lg", picked === null ? cn(idle, "hover:-translate-y-0.5") : option === mistake.right ? good : wrongStyle)}
          >
            {picked !== null && (option === mistake.right ? <Check aria-hidden="true" className="size-5 shrink-0 text-emerald-300" /> : <X aria-hidden="true" className="size-5 shrink-0 text-rose-300" />)}
            <span className={cn(picked !== null && option === mistake.wrong && "line-through decoration-rose-300/80")}>{option}</span>
          </button>
        ))}
      </motion.div>
      <div role="status">
        {picked !== null && (
          <Arrive className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
            <p className="font-heading font-bold">{right ? "Yes, that's the better one." : "Look again: the other one is better."}</p>
            {mistake.whyBn && <p lang="bn" className="mt-1 text-white/85">{mistake.whyBn}</p>}
            <button type="button" onClick={() => say(mistake.right)} className="mt-2 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-soft-blue outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white"><Volume2 aria-hidden="true" className="size-4" />Hear it</button>
          </Arrive>
        )}
      </div>
    </div>
  );
}

export function BuildGame({ sentence, words, onSolved }: { sentence: string; words: string[]; onSolved: () => void }) {
  const [line, setLine] = useState<number[]>([]);
  const [state, setState] = useState<"open" | "wrong" | "right">("open");
  const { controls, shake } = useShake();

  function add(index: number) {
    const next = [...line, index];
    setLine(next);
    if (next.length < words.length) return chime("tap");
    if (next.map((item) => words[item]).join(" ") === sentence) {
      setState("right");
      chime("done");
      say(sentence);
      onSolved();
    } else {
      setState("wrong");
      chime("wrong");
      shake();
    }
  }
  const chip = "rounded-xl border px-4 py-2.5 text-lg font-semibold outline-none focus-visible:ring-2 focus-visible:ring-white";

  return (
    <div className="space-y-6">
      <motion.div animate={controls} aria-label="Your sentence" role="group" className={cn("flex min-h-20 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-4 transition-colors", state === "right" ? "border-emerald-300/70 bg-emerald-400/15" : state === "wrong" ? "border-rose-300/60 bg-rose-400/10" : "border-white/25")}>
        {line.length === 0 && <span className="text-white/60">Tap the words below in the right order.</span>}
        {line.map((index, place) => (
          <motion.button key={index} layoutId={`word-${index}`} type="button" disabled={state === "right"} aria-label={`Take back ${words[index]}`} onClick={() => { setLine(line.filter((_, i) => i !== place)); setState("open"); }} className={cn(chip, "border-white bg-white text-navy")}>
            {words[index]}
          </motion.button>
        ))}
      </motion.div>
      <div className="flex min-h-14 flex-wrap gap-2">
        {words.map((word, index) => !line.includes(index) && (
          <motion.button key={index} layoutId={`word-${index}`} type="button" onClick={() => add(index)} className={cn(chip, "border-white/20 bg-royal hover:border-white/60")}>
            {word}
          </motion.button>
        ))}
      </div>
      <div role="status" className="flex flex-wrap items-center gap-3">
        {state === "right" && <p className="font-heading text-lg font-bold text-emerald-300">Perfect sentence!</p>}
        {state === "wrong" && (
          <>
            <p>Not quite. Tap a word to take it back.</p>
            <button type="button" onClick={() => { setLine([]); setState("open"); }} className="inline-flex items-center gap-1.5 rounded font-semibold text-soft-blue outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white"><RotateCcw aria-hidden="true" className="size-4" />Start over</button>
          </>
        )}
      </div>
    </div>
  );
}
