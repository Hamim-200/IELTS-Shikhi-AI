"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { animate, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Award, Flame, RotateCcw, Sparkles } from "lucide-react";
import { ReviewPrompt } from "@/components/learning/review-prompt";
import { Arrive } from "@/components/learning/lesson/rich-text";
import { badgeById } from "@/lib/games/typing/rewards";
import type { LessonResult } from "@/lib/learning/types";

const COLORS = ["#f5a524", "#7895e8", "#ffffff", "#6ee7b7", "#fda4af"];

export function Confetti() {
  const still = useReducedMotion();
  if (still) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 44 }, (_, i) => (
        <motion.span
          key={i}
          className="absolute top-0 h-3.5 w-2 rounded-[2px]"
          style={{ left: `${(i * 37) % 100}%`, backgroundColor: COLORS[i % COLORS.length] }}
          initial={{ y: -30, rotate: 0, opacity: 1 }}
          animate={{ y: 720, x: ((i * 53) % 120) - 60, rotate: ((i * 97) % 720) - 360, opacity: [1, 1, 0] }}
          transition={{ duration: 2.4 + ((i * 7) % 14) / 10, delay: ((i * 13) % 10) / 12, ease: "easeIn" }}
        />
      ))}
    </div>
  );
}

export function CountUp({ to }: { to: number }) {
  const still = useReducedMotion();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (still) return;
    const run = animate(0, to, { duration: 1.1, ease: "easeOut", onUpdate: (now) => setValue(Math.round(now)) });
    return () => run.stop();
  }, [to, still]);
  return <><span aria-hidden="true">{still ? to : value}</span><span className="sr-only">{to}</span></>;
}

type Props = {
  result: LessonResult | null;
  error: string;
  pending: boolean;
  next: { href: string; title: string } | null;
  onSave: () => void;
  onAgain: () => void;
};

export function FinishStep({ result, error, pending, next, onSave, onAgain }: Props) {
  if (!result) {
    return (
      <div role="status" className="grid min-h-64 place-items-center text-center">
        {pending || !error ? <p className="animate-pulse text-lg">Landing… saving your result</p> : (
          <div>
            <p className="text-lg">{error}</p>
            <button type="button" onClick={onSave} className="mt-4 h-11 rounded-full bg-white px-6 font-semibold text-navy">Save again</button>
          </div>
        )}
      </div>
    );
  }
  const { graded, reward, askReview } = result;
  const share = graded.total ? graded.correct / graded.total : 1;
  const missed = graded.answers.filter((answer) => !answer.correct);
  return (
    <div className="text-center">
      {share >= 0.5 && <Confetti />}
      {graded.total > 0 && (
        <div className="relative mx-auto grid size-40 place-items-center">
          <svg aria-hidden="true" viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
            <circle cx="60" cy="60" r="52" fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="10" />
            <motion.circle cx="60" cy="60" r="52" fill="none" stroke="#f5a524" strokeWidth="10" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: Math.max(share, 0.001) }} transition={{ duration: 1.1, ease: "easeOut" }} />
          </svg>
          <p><span className="block font-heading text-4xl font-extrabold tabular-nums">{graded.correct}/{graded.total}</span><span className="text-sm text-white/70">correct</span></p>
        </div>
      )}
      <p className="mt-5 text-lg text-white/85">
        {share === 1 ? "Perfect landing. You know this one." : share >= 0.5 ? "Good flight. Look at the ones you missed, then move on." : "This one is hard. Fly it again and it will feel easier."}
      </p>
      {reward && (
        <Arrive order={3} className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3">
          <Stat icon={<Sparkles className="size-5 text-highlight" />} label="XP earned">+<CountUp to={reward.xp} /></Stat>
          <Stat icon={<Flame className="size-5 text-highlight" />} label="Day streak"><CountUp to={reward.streak} /></Stat>
          <Stat icon={<Award className="size-5 text-highlight" />} label={reward.leveledUp ? "New level!" : "Level"}><CountUp to={reward.level} /></Stat>
        </Arrive>
      )}
      {reward && (
        <ul className="mt-4 flex flex-wrap justify-center gap-2 text-sm">
          {reward.lines.map((line) => <li key={line.label} className="rounded-full bg-white/10 px-3 py-1">{line.label}{line.xp > 0 && ` +${line.xp}`}</li>)}
          {reward.newBadges.map((id) => <li key={id} className="rounded-full bg-highlight px-3 py-1 font-bold text-navy">New badge: {badgeById(id)?.title ?? id}</li>)}
        </ul>
      )}
      {missed.length > 0 && (
        <details className="mx-auto mt-6 max-w-xl rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-left">
          <summary className="cursor-pointer font-semibold">Look at what you missed ({missed.length})</summary>
          <ul className="mt-3 space-y-3">
            {missed.map((answer) => <li key={answer.id}><p className="font-semibold text-emerald-300">{answer.answer}</p><p className="text-sm text-white/80">{answer.explain}</p></li>)}
          </ul>
        </details>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={onAgain} className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 font-semibold outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white"><RotateCcw aria-hidden="true" className="size-4" />Fly again</button>
        {next && <Link href={next.href} className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-navy outline-none hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-highlight">Next: {next.title}<ArrowRight aria-hidden="true" className="size-4 shrink-0" /></Link>}
      </div>
      {askReview && <ReviewPrompt role="student" afterLesson stage={askReview.stage} />}
    </div>
  );
}

function Stat({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return <div className="rounded-2xl bg-white/10 p-3"><span aria-hidden="true" className="flex justify-center">{icon}</span><p className="mt-1 font-heading text-2xl font-extrabold tabular-nums">{children}</p><p className="text-xs text-white/70">{label}</p></div>;
}
