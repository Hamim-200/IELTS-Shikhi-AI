"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Clock, ExternalLink, Languages, Volume2, VolumeX } from "lucide-react";
import { submitLessonAction } from "@/app/dashboard/learning-actions";
import { BuildGame, FlipCards, MatchGame, SpotGame } from "@/components/learning/lesson/challenges";
import { FinishStep } from "@/components/learning/lesson/finish-step";
import { FlightPath } from "@/components/learning/lesson/flight-path";
import { QuestionStep } from "@/components/learning/lesson/question-step";
import { Blocks, Line } from "@/components/learning/lesson/rich-text";
import { chime, say, setSound, useSound } from "@/components/learning/lesson/sound";
import { toSteps, type LessonStep, type PlayerLesson } from "@/lib/learning/lesson-steps";
import { plainText } from "@/lib/learning/rich-text";
import type { GradedAnswer, LessonResult } from "@/lib/learning/types";

// A lesson as a short flight: one small step at a time, with cards to turn, games and instant answers.
// The steps are made from the lesson text by lib/learning/lesson-steps.ts.

// Stars stay in the side margins: behind text, a dot can look like part of a Bangla letter.
const STARS = Array.from({ length: 26 }, (_, i) => ({ left: i % 2 ? 1 + ((i * 7) % 10) : 89 + ((i * 7) % 10), top: (i * 29) % 100, size: 1 + (i % 3) * 0.7, delay: (i % 7) * 0.5 }));

const labels: Record<LessonStep["kind"], string> = {
  intro: "Ready to fly",
  learn: "Learn",
  bangla: "বাংলায় ব্যাখ্যা",
  match: "Game",
  spot: "Challenge",
  build: "Challenge",
  question: "Quiz",
  finish: "Landed",
};

function heading(step: LessonStep, lesson: PlayerLesson) {
  switch (step.kind) {
    case "intro":
    case "finish":
      return step.kind === "intro" ? lesson.title : "Lesson finished";
    case "learn":
      return step.title || lesson.title;
    case "bangla":
      return lesson.titleBn || "বাংলায় ব্যাখ্যা";
    case "match":
      return "Match the pairs";
    case "spot":
      return "Which one is better?";
    case "build":
      return "Build the sentence";
    case "question":
      return step.question.prompt;
  }
}

/** The English text of a "learn" step, for the read-aloud button. */
function readable(step: Extract<LessonStep, { kind: "learn" }>) {
  return step.blocks
    .flatMap((block) => (block.type === "cards" ? block.pairs.map((pair) => `${pair.term}: ${pair.meaning}`) : block.items))
    .map((item) => plainText(item).replace(/→/g, ", ").replace(/_+/g, " blank "))
    .join(". ");
}

type Props = { lesson: PlayerLesson; next: { href: string; title: string } | null };

export function LessonPlayer({ lesson, next }: Props) {
  const [steps] = useState(() => toSteps(lesson));
  const [current, setCurrent] = useState(0);
  const [reached, setReached] = useState(0);
  const [forward, setForward] = useState(true);
  const [flight, setFlight] = useState(0); // a new number restarts the lesson
  const [solved, setSolved] = useState<number[]>([]);
  const [results, setResults] = useState<Record<string, GradedAnswer>>({});
  const [result, setResult] = useState<LessonResult | null>(null);
  const [error, setError] = useState("");
  const [bangla, setBangla] = useState(false);
  const [pending, startSaving] = useTransition();
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const sound = useSound();
  const still = useReducedMotion();

  const step = steps[current];
  const last = steps.length - 1;
  const game = step.kind === "match" || step.kind === "spot" || step.kind === "build" || step.kind === "question";
  const ready = !game || (step.kind === "question" ? Boolean(results[step.question.id]) : solved.includes(current));

  // Right answers in a row up to the current question.
  let combo = 0;
  for (const item of steps.slice(0, current + 1)) if (item.kind === "question") combo = results[item.question.id]?.correct ? combo + 1 : 0;

  // Stop the voice when the learner leaves the lesson.
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  function save() {
    setError("");
    const answers = Object.fromEntries(Object.values(results).map((item) => [item.id, item.given]));
    startSaving(async () => {
      const reply = await submitLessonAction(lesson.id, answers).catch(() => ({ ok: false as const, error: "Couldn't save your result. Check your connection and try again." }));
      if (reply.ok) {
        setResult(reply);
        chime("done");
      } else setError(reply.error);
    });
  }

  function go(to: number) {
    window.speechSynthesis?.cancel();
    moved.current = true;
    setForward(to > current);
    setCurrent(to);
    setReached((value) => Math.max(value, to));
    if (to > current) chime("tap");
    if (to === last && !result) save();
  }

  function again() {
    moved.current = true;
    setForward(false);
    setFlight((value) => value + 1);
    setCurrent(0);
    setReached(0);
    setSolved([]);
    setResults({});
    setResult(null);
  }

  const solve = () => setSolved((list) => [...list, current]);
  const distance = still ? 0 : 70;

  return (
    <section aria-label={lesson.title} className="relative isolate overflow-hidden rounded-3xl bg-navy text-white shadow-lift">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(70%_50%_at_50%_0%,rgba(49,88,200,0.5),transparent_70%),radial-gradient(50%_40%_at_85%_100%,rgba(120,149,232,0.22),transparent_70%)]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 hidden md:block">
        {STARS.map((star, i) => <span key={i} className="absolute animate-pulse rounded-full bg-white/60" style={{ left: `${star.left}%`, top: `${star.top}%`, width: star.size, height: star.size, animationDelay: `${star.delay}s`, animationDuration: "3.5s" }} />)}
      </div>

      <div className="flex items-center gap-2 px-4 pt-4 sm:gap-4 sm:px-6">
        <div className="min-w-0 flex-1"><FlightPath current={current} total={steps.length} reached={reached} onGo={go} /></div>
        {lesson.bodyBn && (
          <button type="button" aria-expanded={bangla} aria-controls="lesson-bangla" onClick={() => setBangla(!bangla)} className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/20 px-3 text-sm font-semibold outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white">
            <Languages aria-hidden="true" className="size-4" /><span lang="bn">বাংলা</span>
          </button>
        )}
        <button type="button" aria-pressed={sound} aria-label="Lesson sounds" title={sound ? "Turn sounds off" : "Turn sounds on"} onClick={() => setSound(!sound)} className="grid size-10 shrink-0 place-items-center rounded-full border border-white/20 outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white">
          {sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {bangla && (
          <motion.div id="lesson-bangla" lang="bn" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: still ? 0 : 0.3 }} className="overflow-hidden">
            <div className="mx-4 mt-4 max-h-72 space-y-3 overflow-y-auto rounded-2xl border border-highlight/40 bg-[#1b2b5c] p-5 sm:mx-6">
              {lesson.bodyBn.split(/\n+/).filter((line) => line.trim()).map((line, index) => <p key={index}><Line text={line.replace(/^(## |- )/, "")} /></p>)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="min-h-[26rem] px-5 py-8 sm:px-10 sm:py-10">
        <AnimatePresence mode="wait" initial={false} custom={forward}>
          <motion.div
            key={`${flight}-${current}`}
            initial={{ opacity: 0, x: forward ? distance : -distance }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: forward ? -distance : distance }}
            transition={{ duration: still ? 0 : 0.26, ease: "easeOut" }}
            // Move the keyboard and screen reader to the new step, but not when the page first opens.
            onAnimationStart={() => { if (moved.current) { moved.current = false; title.current?.focus({ preventScroll: true }); } }}
            className="mx-auto max-w-2xl text-[1.0625rem] leading-relaxed"
          >
            <p lang={step.kind === "bangla" ? "bn" : undefined} className="text-sm font-semibold text-highlight">
              {labels[step.kind]}{step.kind === "question" && ` · ${step.number} of ${step.total}`}
            </p>
            <h1 ref={title} tabIndex={-1} lang={step.kind === "bangla" ? "bn" : undefined} className={`mt-1 mb-6 font-heading font-extrabold leading-tight outline-none ${step.kind === "intro" ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"}`}>
              {heading(step, lesson)}
            </h1>

            {step.kind === "intro" && (
              <div>
                <p lang="bn" className="text-xl text-white/85">{lesson.titleBn}</p>
                <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-white/75">
                  <span className="inline-flex items-center gap-2"><Clock aria-hidden="true" className="size-4" />About {lesson.minutes} minutes</span>
                  <span>{steps.length - 2} short steps</span>
                  {lesson.quiz.length > 0 && <span>{lesson.quiz.length} quiz questions</span>}
                </p>
              </div>
            )}
            {step.kind === "learn" && (
              <div className="space-y-5">
                {step.blocks.map((block, index) => (block.type === "cards" ? <FlipCards key={index} pairs={block.pairs} /> : <Blocks key={index} blocks={[block]} speak />))}
                <button type="button" onClick={() => say(readable(step))} className="inline-flex items-center gap-2 rounded text-sm font-semibold text-soft-blue outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white"><Volume2 aria-hidden="true" className="size-4" />Read this to me</button>
              </div>
            )}
            {step.kind === "bangla" && <div lang="bn" className="space-y-5 text-lg"><Blocks blocks={step.blocks} speak /></div>}
            {step.kind === "match" && <MatchGame pairs={step.pairs} seed={lesson.id} onSolved={solve} />}
            {step.kind === "spot" && <SpotGame mistake={step.mistake} betterFirst={step.betterFirst} onSolved={solve} />}
            {step.kind === "build" && <BuildGame sentence={step.sentence} words={step.words} onSolved={solve} />}
            {step.kind === "question" && <QuestionStep lessonId={lesson.id} question={step.question} result={results[step.question.id]} combo={combo} onResult={(item) => setResults((all) => ({ ...all, [item.id]: item }))} />}
            {step.kind === "finish" && <FinishStep result={result} error={error} pending={pending} next={next} onSave={save} onAgain={again} />}
            {step.kind === "finish" && lesson.link && <p className="mt-6 text-center"><a href={lesson.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold text-soft-blue hover:text-white"><ExternalLink aria-hidden="true" className="size-4" />Open extra material</a></p>}
          </motion.div>
        </AnimatePresence>
      </div>

      {current < last && (
        <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-navy/60 px-4 py-4 sm:px-6">
          <button type="button" disabled={current === 0} onClick={() => go(current - 1)} className="inline-flex h-12 items-center gap-2 rounded-full px-4 font-semibold text-white/80 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white disabled:invisible"><ArrowLeft aria-hidden="true" className="size-4" />Back</button>
          <button
            type="button"
            onClick={() => go(current + 1)}
            className={`inline-flex h-12 items-center gap-2 rounded-full px-7 font-semibold outline-none transition-transform focus-visible:ring-2 focus-visible:ring-highlight active:scale-95 ${ready ? "bg-highlight text-navy hover:brightness-105" : "border border-white/20 text-white/80 hover:text-white"}`}
          >
            {current === 0 ? "Take off" : !ready ? "Skip" : current === last - 1 ? "Finish" : "Continue"}<ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}
    </section>
  );
}
