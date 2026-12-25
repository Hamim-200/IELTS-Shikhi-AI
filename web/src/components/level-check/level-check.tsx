"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, CircleHelp, Headphones, Play, VolumeX } from "lucide-react";
import { levelCheckAction } from "@/app/level-check/actions";
import { LevelResult } from "@/components/level-check/level-result";
import { DONT_KNOW, NO_SOUND, skillLabels, type CheckHistory, type CheckQuestion, type CheckResult, type Picks } from "@/lib/level-check/types";
import { rememberCheck } from "@/lib/level-check/remember";
import { cn } from "@/lib/utils";

// The level check: intro, rounds of six questions, then the result.
// The server marks every round and decides if the next one is harder or if the level is clear.

export const bigButton =
  "inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-base font-bold text-navy outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-soft-blue/60 disabled:translate-y-0 disabled:opacity-50";
export const panel = "rounded-3xl border border-white/12 bg-white/[0.06] shadow-lift";

const facts = ["12 to 24 questions", "About 10 minutes", "Free, no account needed"];
const steps = [
  { title: "Answer", text: "Grammar, words, short texts and short recordings." },
  { title: "It adapts", text: "Good answers bring harder questions. It stops when your level is clear." },
  { title: "Start right", text: "See your level from A1 to C1, and the stage to start from." },
];
const SET_KEY = "level-check-set";

/** The other set of questions next time. */
function pickSet(): "a" | "b" {
  try {
    const set = localStorage.getItem(SET_KEY) === "a" ? "b" : "a";
    localStorage.setItem(SET_KEY, set);
    return set;
  } catch {
    return Math.random() < 0.5 ? "a" : "b";
  }
}

export function LevelCheck() {
  const still = useReducedMotion();
  const [history, setHistory] = useState<CheckHistory | null>(null);
  const [questions, setQuestions] = useState<CheckQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<Picks>({});
  const [choice, setChoice] = useState<string | null>(null);
  const [noSound, setNoSound] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<CheckHistory | null>(null); // to try again without losing answers
  const [done, setDone] = useState<{ result: CheckResult; saved: boolean } | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const started = history !== null;

  // Keyboard and screen reader users continue at the new question.
  useEffect(() => {
    if (!started) return;
    heading.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
  }, [started, index, questions, done, still]);

  async function load(next: CheckHistory) {
    setBusy(true);
    setFailed(null);
    const step = await levelCheckAction(next).catch(() => ({ ok: false as const }));
    setBusy(false);
    if (!step.ok) return setFailed(next);
    setHistory(next);
    if (step.done) {
      if (!step.saved) rememberCheck(next);
      return setDone({ result: step.result, saved: step.saved });
    }
    setQuestions(step.questions);
    setIndex(0);
    setPicks({});
    setChoice(null);
  }

  function begin() {
    setDone(null);
    setHistory(null);
    setNoSound(false);
    void load({ set: pickSet(), rounds: [] });
  }

  function answer(value: string, silent = noSound) {
    if (!history) return;
    const all = { ...picks, [questions[index].id]: value };
    setPicks(all);
    setChoice(null);
    // Without sound, the listening questions are skipped.
    let to = index + 1;
    while (silent && questions[to]?.audio) all[questions[to++].id] = NO_SOUND;
    if (to < questions.length) return setIndex(to);
    void load({ ...history, rounds: [...history.rounds, all] });
  }

  if (done) return <div ref={top} className="scroll-mt-24"><LevelResult {...done} heading={heading} onAgain={begin} /></div>;

  const trouble = failed && (
    <div role="alert" className="mx-auto mt-5 flex max-w-xl flex-wrap items-center justify-center gap-3 rounded-2xl bg-highlight/15 px-4 py-3 text-sm">
      We couldn&apos;t reach the server. Your answers are still here.
      <button type="button" onClick={() => load(failed)} className="rounded-full border border-white/30 px-4 py-1.5 font-semibold outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white">Try again</button>
    </div>
  );

  if (!started) {
    return (
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-soft-blue">Free level check</p>
        <h1 className="mt-3 bg-linear-to-r from-indigo-300 via-sky-300 to-teal-300 bg-clip-text pb-1 text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">Find your starting stage</h1>
        <p className="mx-auto mt-4 max-w-xl font-accent text-xl font-medium tracking-wide text-white/75 md:text-2xl">Are you A1, B1 or C1? Answer a few questions and start from the lesson that fits you.</p>
        <p lang="bn" className="mx-auto mt-2 max-w-xl text-white/75">কয়েকটি প্রশ্নের উত্তর দাও, আর জেনে নাও তোমার ইংরেজি কোন লেভেলে।</p>
        <ul className="mt-6 flex flex-wrap justify-center gap-2">{facts.map((fact) => <li key={fact} className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-sm font-medium text-white/85">{fact}</li>)}</ul>
        <button type="button" disabled={busy} onClick={begin} className={cn(bigButton, "mt-8")}>{busy ? "Getting your questions…" : "Start the level check"}<ArrowRight aria-hidden="true" className="size-5" /></button>
        {trouble}
        <ol className="mt-12 grid gap-4 text-left sm:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className={cn(panel, "p-5")}>
              <span aria-hidden="true" className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-primary to-royal font-heading text-sm font-bold ring-1 ring-white/25">{i + 1}</span>
              <h2 className="mt-3 font-heading text-lg font-bold">{step.title}</h2>
              <p className="mt-1 text-white/70">{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="mx-auto mt-8 max-w-2xl text-sm text-white/60">The levels A1 to C1 come from the CEFR, the scale that IELTS and most English tests compare themselves with. This is a quick practice estimate. It isn&apos;t an official test and doesn&apos;t check speaking or writing.</p>
      </div>
    );
  }

  const question = questions[index];
  const round = history.rounds.length + 1;
  return (
    <div ref={top} className="mx-auto max-w-2xl scroll-mt-24">
      <div className="flex items-center justify-between gap-3 text-sm font-semibold">
        <span className="text-highlight">Round {round}</span>
        <span className="tabular-nums text-white/75">Question {index + 1} of {questions.length}</span>
      </div>
      <div aria-hidden="true" className="mt-3 flex gap-1.5">{questions.map((item, i) => <span key={item.id} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-300", i < index ? "bg-highlight" : i === index ? "bg-white" : "bg-white/20")} />)}</div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={question.id} initial={{ opacity: 0, x: still ? 0 : 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: still ? 0 : -40 }} transition={{ duration: still ? 0 : 0.18 }} className={cn(panel, "mt-6 p-5 sm:p-8")}>
          <p className="text-sm font-semibold text-soft-blue">{skillLabels[question.skill]}</p>
          <h1 ref={heading} tabIndex={-1} className="mt-1 text-lg font-semibold text-white/85 outline-none">{question.ask}</h1>
          {question.text && (question.skill === "reading"
            ? <p className="mt-4 whitespace-pre-line rounded-2xl bg-white p-5 leading-relaxed text-navy">{question.text}</p>
            : <p className="mt-4 font-heading text-2xl font-bold leading-snug sm:text-3xl"><Gap text={question.text} filled={choice} /></p>)}
          {question.audio && <Clip src={question.audio} onNoSound={() => { setNoSound(true); answer(NO_SOUND, true); }} />}
          <fieldset disabled={busy} className="mt-6 grid gap-3">
            <legend className="sr-only">{question.ask}</legend>
            {question.options.map((option) => (
              <label key={option} className="flex min-h-13 cursor-pointer items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.05] px-4 py-3 text-lg transition-colors hover:bg-white/10 has-checked:border-highlight has-checked:bg-highlight/15 has-focus-visible:ring-2 has-focus-visible:ring-white">
                <input type="radio" name={question.id} value={option} checked={choice === option} onChange={() => setChoice(option)} className="peer sr-only" />
                <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full border-2 border-white/35 text-navy peer-checked:border-highlight peer-checked:bg-highlight">{choice === option && <Check className="size-4" strokeWidth={3} />}</span>
                {option}
              </label>
            ))}
          </fieldset>
        </motion.div>
      </AnimatePresence>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button type="button" disabled={busy} onClick={() => answer(DONT_KNOW)} className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-white/80 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"><CircleHelp aria-hidden="true" className="size-4" />I don&apos;t know</button>
        <button type="button" disabled={busy || choice === null} onClick={() => choice !== null && answer(choice)} className={bigButton}>{busy ? "Checking…" : "Next"}<ArrowRight aria-hidden="true" className="size-5" /></button>
      </div>
      {trouble}
    </div>
  );
}

/** Shows the sentence with its gap, and the chosen word in it. */
function Gap({ text, filled }: { text: string; filled: string | null }) {
  const [before, after] = text.split("___");
  const word = filled && (before.trim() ? filled : filled[0].toUpperCase() + filled.slice(1));
  return <>{before}{word ? <span className="border-b-2 border-highlight text-highlight">{word}</span> : <><span aria-hidden="true" className="inline-block w-20 border-b-2 border-white/50" /><span className="sr-only">gap</span></>}{after}</>;
}

const MAX_PLAYS = 2; // like in many listening tests

function Clip({ src, onNoSound }: { src: string; onNoSound: () => void }) {
  const [plays, setPlays] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [broken, setBroken] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const element = audio.current;
    return () => element?.pause();
  }, []);

  async function play() {
    if (!audio.current) return;
    setPlaying(true);
    setBroken(false);
    audio.current.currentTime = 0;
    try {
      await audio.current.play();
      setPlays((count) => count + 1);
    } catch {
      setPlaying(false);
      setBroken(true);
    }
  }

  const left = MAX_PLAYS - plays;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-white/[0.07] p-4">
      <audio ref={audio} src={src} preload="auto" onEnded={() => setPlaying(false)} />
      <button type="button" disabled={playing || left === 0} onClick={play} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-highlight px-6 font-bold text-navy outline-none focus-visible:ring-4 focus-visible:ring-white/60 disabled:opacity-60">
        {playing ? <Headphones aria-hidden="true" className="size-5 animate-pulse" /> : <Play aria-hidden="true" className="size-5 fill-current" />}
        {playing ? "Playing…" : plays ? "Listen again" : "Listen"}
      </button>
      <p role="status" className="text-sm text-white/75">{broken ? "The sound didn't play. Try again, or skip the listening questions." : left === 0 && !playing ? "You've heard it twice." : `You can listen ${left === 1 ? "one more time" : left === 0 ? "to the end" : "two times"}.`}</p>
      <button type="button" onClick={onNoSound} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-white/80 underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-white"><VolumeX aria-hidden="true" className="size-4" />I can&apos;t listen now</button>
    </div>
  );
}
