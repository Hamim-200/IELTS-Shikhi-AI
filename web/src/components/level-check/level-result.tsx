"use client";

import type { Ref } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Plane, RotateCcw } from "lucide-react";
import { panel } from "@/components/level-check/level-check";
import { LEVELS, levelInfo, skillLabels, type CheckResult } from "@/lib/level-check/types";
import { cn } from "@/lib/utils";

type Props = { result: CheckResult; saved: boolean; heading: Ref<HTMLHeadingElement>; onAgain: () => void };

/** The level, where to start, and what to learn from the wrong answers. */
export function LevelResult({ result, saved, heading, onAgain }: Props) {
  const still = useReducedMotion();
  const info = levelInfo[result.level];
  const at = LEVELS.indexOf(result.level);
  const quiet = "inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 font-semibold outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white";
  return (
    <div className="space-y-6">
      <section aria-labelledby="your-level" className={cn(panel, "p-6 text-center sm:p-10")}>
        <h1 id="your-level" ref={heading} tabIndex={-1} className="outline-none">
          <span className="block font-semibold text-white/75">Your English level</span>
          <motion.span initial={still ? false : { opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 16 }} className="mt-1 block bg-linear-to-r from-indigo-300 via-sky-300 to-teal-300 bg-clip-text font-heading text-7xl font-extrabold tracking-tight text-transparent sm:text-8xl">{result.level}</motion.span>
          <span className="mt-1 block font-heading text-2xl font-bold">{info.name}</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-white/85">{info.can}</p>
        <p lang="bn" className="mx-auto mt-2 max-w-xl text-white/75">{info.bn}</p>

        <ol aria-hidden="true" className="mx-auto mt-8 grid max-w-xl grid-cols-6 gap-1.5 sm:gap-2">
          {LEVELS.map((level, i) => (
            <motion.li key={level} initial={still ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: still ? 0 : 0.15 + i * 0.07 }} className="flex flex-col items-center justify-end gap-2">
              {i === at && <Plane className="size-5 -rotate-45 fill-highlight text-highlight" />}
              <span className={cn("w-full rounded-t-xl", i <= at ? "bg-linear-to-t from-primary to-soft-blue" : "bg-white/12")} style={{ height: 14 + i * 14 }} />
              <span className={cn("text-xs font-semibold sm:text-sm", i === at ? "text-highlight" : "text-white/65")}>{level === "Pre-A1" ? "Start" : level}</span>
            </motion.li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-white/70">{info.ielts} · {result.correct} of {result.total} answers right</p>
      </section>

      <section aria-labelledby="start-here" className="flex flex-col gap-5 rounded-3xl bg-white p-6 text-navy shadow-lift sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <h2 id="start-here" className="font-semibold text-primary">Start here</h2>
          <p className="mt-1 font-heading text-2xl font-extrabold">{info.start.title}</p>
          <p className="text-navy/70">{info.start.label}</p>
          <p className="mt-2 text-sm text-navy/70">{saved ? "Your level is saved. Your dashboard now starts from here." : "Register in the next 7 days on this device, and your level is saved to your account."}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:items-end">
          <Link href={saved ? `/dashboard/lessons/${info.start.lesson}` : "/register"} className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-primary px-7 font-bold text-white outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-soft-blue/60">{saved ? "Open the lesson" : "Register and start"}<ArrowRight aria-hidden="true" className="size-5" /></Link>
          <Link href={info.start.href} className="inline-flex min-h-11 items-center justify-center rounded px-2 text-sm font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary">See what you&apos;ll learn</Link>
        </div>
      </section>

      <section aria-labelledby="your-skills" className={cn(panel, "p-6 sm:p-8")}>
        <h2 id="your-skills" className="font-heading text-xl font-bold">Your answers by skill</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          {result.skills.map(({ skill, correct, total }) => (
            <div key={skill}>
              <div className="flex justify-between gap-3"><dt className="font-semibold">{skillLabels[skill]}</dt><dd className="tabular-nums text-white/75">{total ? `${correct} of ${total}` : "Skipped"}</dd></div>
              <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-white/12"><div className="h-full rounded-full bg-highlight" style={{ width: `${total ? (correct / total) * 100 : 0}%` }} /></div>
            </div>
          ))}
        </dl>
      </section>

      {result.mistakes.length > 0 && (
        <details className={cn(panel, "group p-6 sm:p-8")}>
          <summary className="cursor-pointer rounded font-heading text-xl font-bold outline-none focus-visible:ring-2 focus-visible:ring-white">Learn from {result.mistakes.length} {result.mistakes.length === 1 ? "answer" : "answers"}</summary>
          <ul className="mt-5 divide-y divide-white/12">
            {result.mistakes.map((item) => (
              <li key={item.id} className="py-5 first:pt-0 last:pb-0">
                <p className="text-sm font-semibold text-soft-blue">{skillLabels[item.skill]}</p>
                {item.text && <p className="mt-1 whitespace-pre-line text-white/85">{item.text}</p>}
                {(item.skill === "reading" || item.skill === "listening") && <p className="mt-2 font-semibold">{item.ask}</p>}
                <p className="mt-2 text-white/70">{item.yours ? <>You chose: <span className="text-rose-300">{item.yours}</span></> : "You didn't choose an answer."}</p>
                <p>Correct answer: <strong className="text-emerald-300">{item.answer}</strong></p>
                <p lang="bn" className="mt-1.5 text-white/80">{item.why}</p>
              </li>
            ))}
          </ul>
        </details>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={onAgain} className={quiet}><RotateCcw aria-hidden="true" className="size-4" />Try again with new questions</button>
      </div>
      <p className="mx-auto max-w-2xl text-center text-sm text-white/60">This is a quick practice estimate, not an official CEFR or IELTS result. It doesn&apos;t check your speaking or writing.</p>
    </div>
  );
}
