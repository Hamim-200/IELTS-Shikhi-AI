"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Mic, RotateCcw, Volume2 } from "lucide-react";
import { MicPicker, NO_SOUND, NO_VOICE_YET, Orb, Stage, bigButton, clock, quietButton, type Mood } from "@/components/speaking/stage";
import type { SpeakingTest, TestQuestion } from "@/content/learning/speaking";
import { microphoneProblem, record, type Recorder, type Take } from "@/lib/speaking/recorder";
import { allowSound, speakLine, stopVoice } from "@/lib/speaking/voice";
import { cn } from "@/lib/utils";

// A speaking test: the examiner asks aloud, the learner answers by voice, then the AI marks everything together.
// Each answer is saved as soon as it is finished, so a refresh or a lost connection doesn't lose the test.

const PREPARE_SECONDS = 60;
const partNames = { 1: "Part 1: about you", 2: "Part 2: the long turn", 3: "Part 3: discussion" };

type Phase = "intro" | "asking" | "preparing" | "opening" | "answering" | "quiet" | "paused" | "marking" | "failed";
type Props = { sessionId: string; title: string; card: SpeakingTest["card"]; questions: TestQuestion[]; answered: string[] };

export function TestRunner({ sessionId, title, card, questions, answered }: Props) {
  const router = useRouter();
  const still = useReducedMotion();
  const [index, setIndex] = useState(() => {
    const open = questions.findIndex((item) => !answered.includes(item.id));
    return open === -1 ? questions.length - 1 : open;
  });
  const [phase, setPhase] = useState<Phase>("intro");
  const [seconds, setSeconds] = useState(0);
  const [prepare, setPrepare] = useState(PREPARE_SECONDS);
  const [notes, setNotes] = useState("");
  const [problem, setProblem] = useState("");
  const [silent, setSilent] = useState(false); // recording, but no voice yet
  const [unheard, setUnheard] = useState<Take | null>(null); // an answer that seemed too quiet
  const recorder = useRef<Recorder | null>(null);
  const orb = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const alive = useRef(true);
  const unsaved = useRef(new Map<string, Blob>()); // answers that haven't reached the server
  const uploads = useRef(new Map<string, Promise<void>>());
  const spoke = useRef(answered.length > 0);

  const question = questions[index];
  const resumed = answered.length > 0;

  useEffect(() => {
    alive.current = true;
    void fetch("/api/speaking/voice").catch(() => {}); // wake up the server, so the first question isn't slow
    const warn = (event: BeforeUnloadEvent) => {
      if (unsaved.current.size || recorder.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      alive.current = false;
      window.removeEventListener("beforeunload", warn);
      recorder.current?.cancel();
      stopVoice();
    };
  }, []);

  // The one-minute preparation before Part 2.
  useEffect(() => {
    if (phase !== "preparing") return;
    const timer = setInterval(() => setPrepare((value) => value - 1), 1000);
    return () => clearInterval(timer);
  }, [phase]);

  async function ask(to: number) {
    const item = questions[to];
    setIndex(to);
    setProblem("");
    setPhase("asking");
    heading.current?.focus({ preventScroll: true });
    const how = await speakLine(`/api/speaking/voice?session=${sessionId}&say=${item.id}`, item.text);
    if (!alive.current || how === "stopped") return;
    if (item.part === 2) setPhase("preparing");
    else void answer(item);
  }

  async function answer(item: TestQuestion) {
    stopVoice();
    setProblem("");
    setSeconds(0);
    setSilent(false);
    setUnheard(null);
    setPhase("opening");
    try {
      const next = await record({
        maxSeconds: item.seconds,
        onLevel: (level) => orb.current?.style.setProperty("--level", level.toFixed(2)),
        onSecond: (now, voice) => {
          setSeconds(now);
          setSilent(now >= 5 && !voice);
        },
        onDone: (take) => {
          recorder.current = null;
          if (take && alive.current) keep(item, take);
        },
      });
      if (!alive.current) return next.cancel();
      recorder.current = next;
      setPhase("answering"); // only now, so the first words aren't lost
    } catch (error) {
      setProblem(microphoneProblem(error));
      setPhase("paused");
    }
  }

  function keep(item: TestQuestion, take: Take) {
    if (take.heard !== "voice") {
      setUnheard(take);
      return setPhase("quiet");
    }
    accept(item, take);
  }

  function accept(item: TestQuestion, take: Take) {
    spoke.current = true;
    unsaved.current.set(item.id, take.blob);
    void upload(item.id);
    forward(item);
  }

  function forward(item: TestQuestion) {
    const to = questions.indexOf(item) + 1;
    if (to < questions.length) void ask(to);
    else void mark();
  }

  function upload(id: string) {
    const running = uploads.current.get(id);
    if (running) return running;
    const job = (async () => {
      const blob = unsaved.current.get(id);
      if (!blob) return;
      const data = new FormData();
      data.set("session", sessionId);
      data.set("question", id);
      data.set("audio", blob, id);
      const response = await fetch("/api/speaking/answer", { method: "POST", body: data }).catch(() => null);
      if (response?.ok) unsaved.current.delete(id);
    })().finally(() => uploads.current.delete(id));
    uploads.current.set(id, job);
    return job;
  }

  async function mark() {
    stopVoice();
    setProblem("");
    if (!spoke.current) {
      setProblem("You haven't answered any question yet, so there's nothing to mark.");
      return setPhase("paused");
    }
    setPhase("marking");
    try {
      await Promise.all(uploads.current.values());
      await Promise.all([...unsaved.current.keys()].map(upload)); // one more try for answers that didn't arrive
      if (unsaved.current.size) throw new Error("Some answers didn't reach the server. Check your internet. They're still here, so you can try again.");
      const data = new FormData();
      data.set("session", sessionId);
      const response = await fetch("/api/speaking/grade", { method: "POST", body: data });
      const reply = await response.json();
      if (!response.ok) throw new Error(reply.error);
      if (alive.current) router.push(`/dashboard/speaking/report/${sessionId}`);
    } catch (error) {
      if (!alive.current) return;
      setProblem(error instanceof TypeError || error instanceof SyntaxError ? "We couldn't reach the server. Your answers are saved. Try again." : (error as Error).message);
      setPhase("failed");
    }
  }

  function begin() {
    allowSound();
    if (answered.length === questions.length) void mark();
    else void ask(index);
  }

  if (phase === "intro") {
    return (
      <Stage label={title} className="px-6 py-10 sm:px-12 sm:py-14">
        <h1 className="font-heading text-3xl font-extrabold sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-xl text-lg text-white/85">The examiner asks you {questions.length} questions aloud. You answer by voice, then you get estimated scores and a report.</p>
        <ul className="mt-6 max-w-xl space-y-3">
          <li><strong>{partNames[1]}.</strong> Short answers, two or three sentences each.</li>
          <li><strong>{partNames[2]}.</strong> One minute to prepare, then speak for up to two minutes.</li>
          <li><strong>{partNames[3]}.</strong> Longer answers with reasons and examples.</li>
        </ul>
        <p lang="bn" className="mt-6 max-w-xl text-white/85">নিরিবিলি জায়গায় বসুন, হেডফোন থাকলে ব্যবহার করুন। পুরো টেস্টে ১০ থেকে ১৫ মিনিট লাগবে। প্রশ্ন শেষ হলেই রেকর্ডিং শুরু হবে।</p>
        <button type="button" onClick={begin} className={cn(bigButton, "mt-8 bg-highlight text-navy")}><Mic aria-hidden="true" className="size-5" />{resumed ? `Continue from question ${index + 1}` : "Start the test"}</button>
        <p className="mt-6 max-w-xl text-sm text-white/65">Your recordings are sent to Google Gemini for marking and saved with your report. You can delete them there. The scores are practice estimates, not official IELTS scores.</p>
        <Link href="/dashboard/speaking" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-soft-blue hover:text-white"><ArrowLeft aria-hidden="true" className="size-4" />Back</Link>
      </Stage>
    );
  }

  if (phase === "marking" || phase === "failed") {
    return (
      <Stage label={title} className="grid min-h-[30rem] place-items-center px-6 py-12 text-center">
        <div>
          <div className="flex justify-center"><Orb mood={phase === "marking" ? "thinking" : "idle"} /></div>
          <h1 className="mt-6 font-heading text-2xl font-extrabold">{phase === "marking" ? "Listening to your answers" : "We couldn't mark it yet"}</h1>
          <p role={phase === "marking" ? "status" : "alert"} className="mx-auto mt-2 max-w-md text-white/85">{phase === "marking" ? "This can take up to a minute. Please keep this page open." : problem}</p>
          {phase === "failed" && <button type="button" onClick={mark} className={cn(bigButton, "mt-6 bg-highlight text-navy")}><RotateCcw aria-hidden="true" className="size-5" />Try again</button>}
        </div>
      </Stage>
    );
  }

  const mood: Mood = phase === "asking" ? "speaking" : phase === "answering" ? "listening" : "idle";
  const status = { asking: "Listen to the question", preparing: "Prepare your answer", opening: "Turning on the microphone…", answering: silent ? NO_VOICE_YET : "Speak now", quiet: unheard?.heard === "nothing" ? NO_SOUND : `We couldn't hear you${unheard?.microphone ? ` with "${unheard.microphone}"` : ""}. Come closer and speak louder, or pick another microphone.`, paused: "" }[phase];
  const time = phase === "preparing" ? Math.max(0, prepare) : question.seconds - seconds;
  return (
    <Stage label={title} className="flex min-h-[36rem] flex-col">
      <header className="px-5 pt-5 sm:px-8">
        <div className="flex items-center justify-between gap-3 text-sm font-semibold"><span className="text-highlight">{partNames[question.part]}</span><span className="tabular-nums text-white/75">{index + 1} of {questions.length}</span></div>
        <div aria-hidden="true" className="mt-3 flex gap-1.5">{questions.map((item, i) => <span key={item.id} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-500", i < index ? "bg-highlight" : i === index ? "bg-white" : "bg-white/20")} />)}</div>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-5 px-5 py-6 sm:gap-7 sm:py-8 text-center sm:px-8">
        <Orb mood={mood} ref={orb} small={question.part === 2} />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={question.id} initial={{ opacity: 0, x: still ? 0 : 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: still ? 0 : -50 }} transition={{ duration: still ? 0 : 0.22 }} className="w-full max-w-2xl">
            <h1 ref={heading} tabIndex={-1} className="font-heading text-2xl font-extrabold leading-snug outline-none sm:text-3xl">{question.part === 2 ? card.task : question.text}</h1>
            {question.part === 2 && (
              <div className="mx-auto mt-4 max-w-md text-left">
                <p className="font-semibold">You should say:</p>
                <ul className="mt-1 list-disc space-y-1 pl-5">{card.points.map((point) => <li key={point}>{point}</li>)}</ul>
                <p className="mt-1">{card.end}</p>
                <label className="mt-4 block text-sm font-semibold">Your notes (only you see them)
                  <textarea rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} className="mt-1.5 w-full rounded-2xl border border-white/20 bg-white/[0.07] px-4 py-3 text-base font-normal outline-none focus:border-white/60" />
                </label>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        <div>
          <p role="status" className="font-semibold text-white/90">{phase === "preparing" && prepare <= 0 ? "Time to speak. Tap the button when you're ready." : status}</p>
          {(phase === "preparing" || phase === "answering") && <p className="mt-1 font-heading text-3xl font-extrabold tabular-nums text-highlight" aria-label={`${time} seconds left`}>{clock(time)}</p>}
          {problem && <p role="alert" className="mx-auto max-w-md rounded-2xl bg-highlight/15 px-4 py-2.5 text-sm">{problem}</p>}
          {(phase === "quiet" || (phase === "paused" && problem)) && <div className="mx-auto mt-3 max-w-md text-sm"><MicPicker /></div>}
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-4 sm:px-8">
        <button type="button" disabled={phase === "answering" || phase === "opening"} onClick={() => ask(index)} className={quietButton}><Volume2 aria-hidden="true" className="size-4" />Hear the question again</button>
        <div className="flex flex-wrap gap-3">
          {phase === "quiet" && unheard?.heard === "quiet" && <button type="button" onClick={() => accept(question, unheard)} className={quietButton}>Use it anyway</button>}
          {phase !== "answering" && phase !== "opening" && <button type="button" onClick={() => { stopVoice(); forward(question); }} className={quietButton}>Skip</button>}
          {phase === "answering" ? (
            <button type="button" onClick={() => recorder.current?.stop()} className={cn(bigButton, "bg-highlight text-navy")}>{index === questions.length - 1 ? "Finish the test" : "Next question"}<ArrowRight aria-hidden="true" className="size-5" /></button>
          ) : (
            <button type="button" disabled={phase === "opening"} onClick={() => answer(question)} className={cn(bigButton, "bg-white text-navy")}><Mic aria-hidden="true" className="size-5" />{phase === "quiet" || phase === "paused" ? "Try again" : "Answer now"}</button>
          )}
        </div>
      </footer>
    </Stage>
  );
}
