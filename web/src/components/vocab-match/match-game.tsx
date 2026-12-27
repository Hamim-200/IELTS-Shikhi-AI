"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Lightbulb, Volume2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { finishRoundAction, nextSetAction } from "@/app/games/vocabulary-match/actions";
import { Feedback, NextButton, PlayBar, praise, primary, quiet, useQuietExit, useRow } from "@/components/games/play-kit";
import { chime, say } from "@/components/learning/lesson/sound";
import { MotifArt } from "@/components/vocab-match/patch";
import { SetDone } from "@/components/vocab-match/set-done";
import { ThreadBoard } from "@/components/vocab-match/thread-board";
import { RewardChips } from "@/components/word-guess/reward-chips";
import { roundCopy } from "@/content/vocab-match";
import type { MatchResult, MatchSet } from "@/lib/db/match-sets";
import { motifAt, THREADS, type Motif } from "@/lib/games/vocab-match/motifs";
import { ROUNDS, SET_WORDS, type Try } from "@/lib/games/vocab-match/types";
import type { GuessWord } from "@/lib/games/word-guess/types";
import { cn } from "@/lib/utils";

// One set of Vocabulary Match: look at five words, then sew them to their partners in three rounds.
// Each pair adds stitches to the picture in the hoop. A finished set is one patch of the player's quilt.

const offline = (): MatchResult => ({ ok: false, error: "Couldn't reach the server. Please try again." });

/** meet: look at the words first. A number is a round. */
type Step = "meet" | number;

export function MatchGame({ first }: { first: MatchSet }) {
  const [set, setSet] = useState(first);
  const [step, setStep] = useState<Step>(first.done || "meet");
  /** Pairs joined in the round that is being played, for the hoop. */
  const [joined, setJoined] = useState(0);
  const { row, bestRow, answer, resetRow } = useRow();
  const [pending, start] = useTransition();
  const still = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  useQuietExit();

  const go = (next: Step) => {
    setStep(next);
    setJoined(0);
    stage.current?.scrollIntoView({ block: "nearest" });
  };
  const more = () =>
    start(async () => {
      const result = await nextSetAction(set.level).catch(offline);
      if (!result.ok) return void toast.error(result.error);
      setSet(result.set);
      setStep("meet");
      setJoined(0);
      resetRow();
    });

  if (step === ROUNDS.length) return <SetDone set={set} bestRow={bestRow} pending={pending} onMore={more} />;

  const motif = motifAt(set.quilt.length);
  const xp = set.rewards.reduce((sum, reward) => sum + (reward?.xp ?? 0), 0);
  const sewn = step === "meet" ? 0 : (step * SET_WORDS + joined) / (ROUNDS.length * SET_WORDS);

  return (
    <section
      aria-label="Vocabulary Match"
      className="relative overflow-hidden rounded-3xl bg-[#0b5154] bg-[repeating-linear-gradient(0deg,rgb(255_255_255/0.035)_0_1px,transparent_1px_4px),repeating-linear-gradient(90deg,rgb(0_0_0/0.07)_0_1px,transparent_1px_4px)] shadow-lift"
    >
      <div ref={stage} className="scroll-mt-20 space-y-3 px-4 pt-4 sm:px-8 sm:pt-6">
        <div className="flex items-center gap-4">
          <Hoop motif={motif} sewn={sewn} />
          <div className="min-w-0 flex-1">
            <p className="font-heading text-xl font-extrabold sm:text-2xl">Patch {set.quilt.length + 1}: {motif.name}</p>
            <ol className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[0.8rem] font-semibold sm:gap-x-5 sm:text-sm">
              {ROUNDS.map((round, i) => (
                <li key={round} aria-current={step === i ? "step" : undefined} className={cn("border-b-3 border-dashed pb-1", step === i ? "border-[#ffc233]" : step !== "meet" && i < step ? "border-[#b9e769]" : "border-white/20 text-white/70")}>
                  {roundCopy[round].name}
                  {step !== "meet" && i < step && <span className="sr-only"> (done)</span>}
                </li>
              ))}
            </ol>
          </div>
        </div>
        <PlayBar label={step === "meet" ? "Five words" : `Round ${step + 1} of ${ROUNDS.length}`} row={row} xp={xp} accent="text-[#ffc233]" />
      </div>

      <div className="px-4 pb-7 pt-1 sm:px-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={`${set.id}-${step}`} initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={still ? undefined : { opacity: 0 }} transition={{ duration: 0.12 }} className="mx-auto max-w-3xl">
            {step === "meet" ? (
              <Meet words={set.words} onDone={() => go(0)} />
            ) : (
              <RoundStep set={set} round={step} row={row} onAnswer={answer} onJoined={setJoined} onSaved={setSet} onDone={() => go(step + 1)} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

/** The embroidery hoop: the chalk line of the picture, sewn from the bottom up. */
function Hoop({ motif, sewn }: { motif: Motif; sewn: number }) {
  const still = useReducedMotion();
  return (
    <div role="img" aria-label={`${motif.name}, ${Math.round(sewn * 100)}% sewn`} className="relative grid size-20 shrink-0 place-items-center rounded-full border-[6px] border-[#d9a566] bg-[#083537] shadow-[0_4px_0_rgb(0_0_0/0.3),inset_0_0_0_2px_rgb(0_0_0/0.25)] sm:size-28">
      <span className="absolute -top-3 h-3.5 w-4 rounded-sm bg-[#d9a566]" />
      <MotifArt motif={motif} chalk className="size-[82%] text-white/45" />
      <motion.span className="absolute inset-0 grid place-items-center" initial={false} animate={{ clipPath: `inset(${(1 - sewn) * 100}% 0% 0% 0%)` }} transition={{ duration: still ? 0 : 0.7 }}>
        <MotifArt motif={motif} className="size-[82%]" />
      </motion.span>
    </div>
  );
}

/** What to do now. Gets the focus, so a screen reader reads the new step. */
function Task({ title }: { title: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return <h2 ref={heading} tabIndex={-1} className="text-balance text-center text-lg font-bold outline-none sm:text-xl">{title}</h2>;
}

function Meet({ words, onDone }: { words: GuessWord[]; onDone: () => void }) {
  return (
    <div className="space-y-4">
      <Task title="First, look at the words. Tap one to hear it" />
      <ul className="grid gap-2 sm:grid-cols-2 sm:gap-3">
        {words.map((word, i) => (
          <li key={word.word} className="sm:last:col-span-2">
            <button type="button" onClick={() => say(word.word, word.meaningBn)} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-navy outline-2 -outline-offset-[6px] outline-dashed outline-navy/30 transition-[filter] hover:brightness-110 focus-visible:ring-4 focus-visible:ring-white sm:py-3.5" style={{ backgroundColor: THREADS[i] }}>
              <span className="min-w-0 flex-1">
                <span className="text-xl font-extrabold sm:text-2xl">{word.word}</span>{" "}
                <span lang="bn" className="text-lg font-medium">{word.meaningBn}</span>
              </span>
              <Volume2 aria-hidden="true" className="size-5 shrink-0" />
              <span className="sr-only">Listen</span>
            </button>
          </li>
        ))}
      </ul>
      <NextButton onClick={onDone}>Start sewing</NextButton>
    </div>
  );
}

type RoundProps = {
  set: MatchSet;
  round: number;
  row: number;
  onAnswer: (clean: boolean) => void;
  onJoined: (count: number) => void;
  onSaved: (set: MatchSet) => void;
  onDone: () => void;
};

function RoundStep({ set, round, row, onAnswer, onJoined, onSaved, onDone }: RoundProps) {
  const kind = ROUNDS[round];
  const [tries, setTries] = useState<Try[]>([]);
  const [message, setMessage] = useState<{ word: GuessWord; right: boolean } | null>(null);
  const [failed, setFailed] = useState(false);
  const [saving, start] = useTransition();
  const joined = tries.filter((one) => one.right === null || one.left === one.right).map((one) => one.left);
  const missed = tries.some((one) => one.left !== one.right);
  const full = joined.length === set.words.length;
  const saved = set.done > round;
  const reward = set.rewards[round];

  const save = (all: Try[]) =>
    start(async () => {
      const result = await finishRoundAction(set.id, round, all).catch(offline);
      setFailed(!result.ok);
      if (result.ok) onSaved(result.set);
      else toast.error(result.error);
    });

  function add(one: Try) {
    if (full) return;
    const next = [...tries, one];
    const right = one.right === null || one.left === one.right;
    setTries(next);
    onAnswer(one.left === one.right);
    // A wrong try tells what the partner belongs to, so a mistake teaches a word too.
    setMessage({ word: set.words[one.right ?? one.left], right });
    chime(right ? "right" : "wrong", right ? row : 0);
    if (!right) return;
    say(kind === "sentence" ? set.words[one.left].example : kind === "synonym" ? `${set.words[one.left].word}. ${set.words[one.left].synonym}.` : set.words[one.left].word, kind === "bangla" ? set.words[one.left].meaningBn : "");
    onJoined(joined.length + 1);
    if (joined.length + 1 === set.words.length) save(next);
  }
  const help = () => add({ left: set.words.findIndex((_, i) => !joined.includes(i)), right: null });

  return (
    <div className="space-y-3">
      <Task title={full ? `${missed ? "All five are sewn on!" : "Perfect! Not one mistake."}` : roundCopy[kind].task} />
      <ThreadBoard round={kind} words={set.words} order={set.orders[round]} joined={joined} hints={kind === "sentence" && missed} onTry={(left, right) => add({ left, right })} />
      <Feedback>
        {full && reward ? (
          <span className="inline-block rounded-full bg-highlight px-4 py-1 text-navy">+{reward.xp} XP</span>
        ) : full ? null : !message ? (
          <span className="font-normal text-white/85">Tap a card to hear it. Then pull a thread across, or tap its partner.</span>
        ) : message.right ? (
          <>{praise(row)} {message.word.word} = {kind === "synonym" ? message.word.synonym : <span lang="bn">{message.word.meaningBn}</span>}</>
        ) : kind === "bangla" ? (
          <><span lang="bn">{message.word.meaningBn}</span> means <b>{message.word.word}</b>. Try again.</>
        ) : kind === "synonym" ? (
          <>{message.word.synonym} is close to <b>{message.word.word}</b>. Try again.</>
        ) : (
          "Not there. Use the Bangla below the sentences."
        )}
      </Feedback>
      {full && reward && (reward.leveledUp || reward.newBadges.length > 0) && (
        <div className="flex justify-center"><RewardChips level={reward.leveledUp ? reward.level : null} badges={reward.newBadges} /></div>
      )}
      {!full ? (
        <div className="flex justify-center">
          <button type="button" onClick={help} className={quiet}>
            <Lightbulb aria-hidden="true" className="size-4 text-[#ffc233]" />
            Help me with one
          </button>
        </div>
      ) : saved ? (
        <NextButton onClick={onDone}>{roundCopy[kind].done}</NextButton>
      ) : failed ? (
        <div className="flex justify-center"><button type="button" disabled={saving} onClick={() => save(tries)} className={primary}>Save again</button></div>
      ) : (
        <p role="status" className="h-13 content-center text-center text-white/85">Saving your stitches…</p>
      )}
    </div>
  );
}
