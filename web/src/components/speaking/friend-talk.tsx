"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Check, Flag, Mic, RotateCcw, Square, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { finishTalkAction } from "@/app/dashboard/speaking/actions";
import { FixList, HearButton, SoundList } from "@/components/speaking/fixes";
import { MicPicker, NO_SOUND, NO_VOICE_YET, Orb, Stage, bigButton, clock, langOf, quietButton, type Mood } from "@/components/speaking/stage";
import { microphoneProblem, record, type Recorder, type Take } from "@/lib/speaking/recorder";
import { EXPLAIN, type Explain, type Turn } from "@/lib/speaking/types";
import { allowSound, speakLine, stopVoice } from "@/lib/speaking/voice";
import { cn } from "@/lib/utils";

// Talking with Buddy: tap, speak, and Buddy answers by voice and shows the corrections.

const MAX_SECONDS = 60;
const explainLabels: Record<Explain, string> = { auto: "Like me", bn: "বাংলা", en: "English" };
const ANSWER_SECONDS = 90; // the server gives up earlier and says why
type Step = "microphone" | "voice" | null; // what we're waiting for
const moodText: Record<Mood, string> = { idle: "Tap the button and speak", listening: "I'm listening…", thinking: "Let me think…", speaking: "Buddy is talking" };

type Props = { sessionId: string; title: string; titleBn: string; opening: string; first: Turn[]; firstExplain: Explain };

export function FriendTalk({ sessionId, title, titleBn, opening, first, firstExplain }: Props) {
  const router = useRouter();
  const still = useReducedMotion();
  const [turns, setTurns] = useState(first);
  const [started, setStarted] = useState(false);
  const [mood, setMood] = useState<Mood>("idle");
  const [seconds, setSeconds] = useState(0);
  const [step, setStep] = useState<Step>(null);
  const [silent, setSilent] = useState(false); // listening, but no voice yet
  const [pickMic, setPickMic] = useState(false);
  const [explain, setExplain] = useState(firstExplain);
  const [handsFree, setHandsFree] = useState(false);
  const [problem, setProblem] = useState("");
  const [again, setAgain] = useState<Take | null>(null); // a recording that the AI hasn't answered
  const [ending, setEnding] = useState(false);
  const recorder = useRef<Recorder | null>(null);
  const orb = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  const free = useRef(false); // hands-free, readable from callbacks that started earlier

  useEffect(() => {
    alive.current = true;
    // Wake up the server, so the first answer isn't slow.
    for (const route of ["turn", "voice"]) void fetch(`/api/speaking/${route}`).catch(() => {});
    return () => {
      alive.current = false;
      recorder.current?.cancel();
      stopVoice();
    };
  }, []);
  useEffect(() => {
    if (turns.length) end.current?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
  }, [turns, still]);

  async function talk(which: string, text: string) {
    setMood("speaking");
    setStep("voice");
    const how = await speakLine(`/api/speaking/voice?session=${sessionId}&say=${which}`, text, () => setStep(null));
    if (!alive.current || how === "stopped") return;
    if (how === "no-bangla") setProblem("Your browser has no Bangla voice, so only the English part was read. The full text is on the screen.");
    if (how === "silent") setProblem("Your browser couldn't play a voice. You can read Buddy's words on the screen.");
    setMood("idle");
    if (free.current) void listen();
  }

  function begin() {
    allowSound();
    setStarted(true);
    const last = turns.at(-1);
    void talk(last ? String(turns.length - 1) : "opening", last ? last.reply : opening);
  }

  async function listen() {
    stopVoice();
    allowSound();
    setProblem("");
    setAgain(null);
    setPickMic(false);
    setSeconds(0);
    setSilent(false);
    setStep("microphone");
    setMood("thinking");
    try {
      const next = await record({
        maxSeconds: MAX_SECONDS,
        quietSeconds: free.current ? 3 : undefined,
        onLevel: (level) => orb.current?.style.setProperty("--level", level.toFixed(2)),
        onSecond: (now, voice) => {
          setSeconds(now);
          setSilent(now >= 4 && !voice);
        },
        onDone: (take) => {
          recorder.current = null;
          if (!alive.current) return;
          if (!take) return setMood("idle");
          if (take.heard !== "voice") {
            setMood("idle");
            setPickMic(true);
            if (take.heard === "quiet") setAgain(take);
            return setProblem(take.heard === "nothing" ? NO_SOUND : `I couldn't hear you${take.microphone ? ` with "${take.microphone}"` : ""}. Come closer and speak louder, or pick another microphone.`);
          }
          void send(take);
        },
      });
      // The learner left while the browser was asking for permission.
      if (!alive.current) return next.cancel();
      recorder.current = next;
      setStep(null);
      setMood("listening"); // only now, so the first words aren't lost
    } catch (error) {
      if (!alive.current) return;
      setMood("idle");
      setPickMic(true);
      setProblem(microphoneProblem(error));
    }
  }

  async function send(take: Take) {
    setStep(null);
    setPickMic(false);
    setMood("thinking");
    setProblem("");
    setAgain(null);
    const data = new FormData();
    data.set("session", sessionId);
    data.set("explain", explain);
    data.set("audio", take.blob, "talk");
    try {
      const response = await fetch("/api/speaking/turn", { method: "POST", body: data, signal: AbortSignal.timeout(ANSWER_SECONDS * 1000) });
      const reply = await response.json().catch(() => ({ error: "Something went wrong on the server. Your recording is still here." }));
      if (!alive.current) return;
      if (!response.ok) throw new Error(reply.error);
      if (reply.index === null) {
        setMood("idle");
        return setProblem(reply.turn.reply);
      }
      setTurns((list) => [...list, reply.turn]);
      void talk(String(reply.index), reply.turn.reply);
    } catch (error) {
      if (!alive.current) return;
      setMood("idle");
      setAgain(take);
      setProblem((error as Error).name === "TimeoutError" ? "The answer took too long. Your recording is still here." : error instanceof TypeError ? "We couldn't reach the server. Check your internet. Your recording is still here." : (error as Error).message);
    }
  }

  async function finish() {
    recorder.current?.cancel();
    stopVoice();
    setEnding(true);
    const result = await finishTalkAction(sessionId).catch(() => ({ ok: false as const, error: "Couldn't finish the talk. Please try again." }));
    if (result.ok) return router.push(`/dashboard/speaking/report/${sessionId}`);
    setEnding(false);
    setMood("idle");
    toast.error(result.error);
  }

  if (!started) {
    return (
      <Stage label={title} className="px-6 py-12 text-center sm:py-16">
        <div className="flex justify-center"><Orb mood="idle" /></div>
        <h1 className="mt-6 font-heading text-3xl font-extrabold sm:text-4xl">{title}</h1>
        <p lang="bn" className="mt-1 text-lg text-white/80">{titleBn}</p>
        <p className="mx-auto mt-5 max-w-md text-white/85">Talk to Buddy like a friend. Buddy listens, answers by voice, and shows you a better way to say it.</p>
        <p lang="bn" className="mx-auto mt-2 max-w-md text-white/85">ইংরেজিতে আটকে গেলে বাংলায় বলো। ইংরেজিতে কীভাবে বলতে হয়, Buddy শিখিয়ে দেবে।</p>
        <button type="button" onClick={begin} className={cn(bigButton, "mt-8 bg-highlight text-navy")}><Mic aria-hidden="true" className="size-5" />{turns.length ? "Continue the talk" : "Start talking"}</button>
        <p className="mx-auto mt-6 max-w-md text-sm text-white/65">Your voice is sent to Google Gemini so it can answer you. We don&apos;t keep the recordings of this talk.</p>
        <Link href="/dashboard/speaking" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-soft-blue hover:text-white"><ArrowLeft aria-hidden="true" className="size-4" />Choose another topic</Link>
      </Stage>
    );
  }

  return (
    <Stage label={title} className="flex h-[calc(100dvh-7.5rem)] min-h-[34rem] flex-col">
      <header className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-6">
        <h1 className="min-w-0 truncate font-heading text-lg font-bold">{title}</h1>
        <button type="button" disabled={ending || mood === "thinking" || !turns.length} onClick={finish} className={cn(quietButton, "shrink-0")}><Flag aria-hidden="true" className="size-4" />{ending ? "Finishing…" : "Finish"}</button>
      </header>

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 py-5 sm:px-6" tabIndex={0} role="log" aria-label="Your talk with Buddy">
        <BuddyLine text={opening} onHear={() => talk("opening", opening)} busy={mood === "listening" || mood === "thinking"} />
        {turns.map((turn, index) => (
          <motion.div key={index} initial={still ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 26 }} className="mx-auto max-w-2xl space-y-3">
            <div className="ml-auto w-fit max-w-[88%] rounded-3xl rounded-br-md bg-primary px-4 py-3 text-white">
              <p className="text-xs font-semibold text-white/75">You said</p>
              <p lang={langOf(turn.heard)}>{turn.heard}</p>
            </div>
            <Corrections turn={turn} />
            <BuddyLine text={turn.reply} onHear={() => talk(String(index), turn.reply)} busy={mood === "listening" || mood === "thinking"} />
          </motion.div>
        ))}
        <div ref={end} />
      </div>

      <footer className="border-t border-white/10 bg-navy/70 px-4 pb-4 pt-3 sm:px-6">
        {problem && (
          <div role="alert" className="mx-auto mb-3 flex max-w-2xl flex-wrap items-center gap-3 rounded-2xl bg-highlight/15 px-4 py-2.5 text-sm">
            <p lang={langOf(problem)} className="min-w-0 flex-1">{problem}</p>
            {again && <button type="button" onClick={() => send(again)} className={quietButton}><RotateCcw aria-hidden="true" className="size-4" />{pickMic ? "Send it anyway" : "Send again"}</button>}
            {pickMic && <MicPicker />}
          </div>
        )}
        <div className="mx-auto flex max-w-2xl items-center gap-4">
          <Orb mood={mood} ref={orb} small />
          <div className="min-w-0 flex-1">
            <p role="status" className="text-sm font-semibold text-white/85">{step === "microphone" ? "Turning on the microphone. Allow it if your browser asks…" : step === "voice" && mood === "speaking" ? "Buddy is getting ready to talk…" : mood === "listening" && silent ? NO_VOICE_YET : moodText[mood]}{mood === "listening" && <span className="ml-2 tabular-nums text-highlight" aria-hidden="true">{clock(seconds)}</span>}</p>
            {mood === "listening" ? (
              <button type="button" onClick={() => recorder.current?.stop()} className={cn(bigButton, "mt-2 w-full bg-white text-navy sm:w-auto")}><Square aria-hidden="true" className="size-4 fill-current" />Done</button>
            ) : (
              <button type="button" disabled={mood === "thinking" || ending} onClick={listen} className={cn(bigButton, "mt-2 w-full bg-highlight text-navy sm:w-auto")}><Mic aria-hidden="true" className="size-5" />{mood === "speaking" ? "Answer now" : "Speak"}</button>
            )}
          </div>
        </div>
        <div className="mx-auto mt-3 flex max-w-2xl flex-wrap items-center justify-between gap-x-3 gap-y-2 text-[0.8125rem] sm:text-sm">
          <fieldset className="flex items-center gap-1.5 sm:gap-2">
            <legend className="float-left mr-1 whitespace-nowrap text-white/75 sm:mr-2"><span className="sm:hidden">Explain in</span><span className="max-sm:hidden">Buddy explains in</span></legend>
            {EXPLAIN.map((value) => (
              <label key={value} className="cursor-pointer whitespace-nowrap rounded-full border border-white/20 px-2.5 py-1 font-semibold sm:px-3 has-checked:border-highlight has-checked:bg-highlight has-checked:text-navy has-focus-visible:ring-2 has-focus-visible:ring-white">
                <input type="radio" name="explain" value={value} checked={explain === value} onChange={() => setExplain(value)} className="sr-only" />
                <span lang={value === "bn" ? "bn" : "en"}>{explainLabels[value]}</span>
              </label>
            ))}
          </fieldset>
          <label className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-white/85" title="Buddy listens by itself after talking, and answers when you stop for 3 seconds">
            <input type="checkbox" checked={handsFree} onChange={(event) => { free.current = event.target.checked; setHandsFree(event.target.checked); }} className="size-4 accent-highlight" />
            Hands-free
          </label>
        </div>
      </footer>
    </Stage>
  );
}

function BuddyLine({ text, onHear, busy }: { text: string; onHear: () => void; busy: boolean }) {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="w-fit max-w-[88%] rounded-3xl rounded-bl-md border border-white/10 bg-white/[0.08] px-4 py-3">
        <p className="text-xs font-semibold text-highlight">Buddy</p>
        <p lang={langOf(text)}>{text}</p>
        <button type="button" disabled={busy} onClick={onHear} className="mt-1.5 inline-flex min-h-8 items-center gap-1.5 rounded text-xs font-semibold text-soft-blue outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"><Volume2 aria-hidden="true" className="size-3.5" />Hear again</button>
      </div>
    </div>
  );
}

function Corrections({ turn }: { turn: Turn }) {
  if (!turn.better && !turn.fixes.length && !turn.sounds.length) {
    return <p className="ml-auto flex w-fit items-center gap-1.5 text-sm font-semibold text-emerald-300"><Check aria-hidden="true" className="size-4" />That was correct English</p>;
  }
  return (
    <div className="ml-auto w-fit max-w-[94%] space-y-4 rounded-3xl border border-highlight/35 bg-[#1b2b5c] px-4 py-4">
      {turn.better && (
        <div>
          <p className="text-xs font-semibold text-highlight">Say it like this</p>
          <p lang="en" className="mt-0.5 text-lg font-semibold">{turn.better}</p>
          <div className="mt-1.5"><HearButton text={turn.better} /></div>
        </div>
      )}
      {turn.fixes.length > 0 && <FixList fixes={turn.fixes} bad="text-rose-300" good="text-emerald-300" />}
      {turn.sounds.length > 0 && <div><p className="mb-1 text-xs font-semibold text-highlight">Say it more clearly</p><SoundList sounds={turn.sounds} /></div>}
    </div>
  );
}
