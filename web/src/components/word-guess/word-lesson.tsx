"use client";

import { useCallback, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { ArrowRight, Check, Eye, Flame, Lightbulb, Sparkles, Volume2, VolumeX } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { nextLessonAction, spellAction } from "@/app/games/word-guess/actions";
import { chime, say, setSound, useSound } from "@/components/learning/lesson/sound";
import { FlapBoard, type Flap } from "@/components/word-guess/flap-board";
import { Landing } from "@/components/word-guess/landing";
import { RewardChips } from "@/components/word-guess/reward-chips";
import { RouteBar } from "@/components/word-guess/route-bar";
import type { LessonItem, LessonResult, LessonView } from "@/lib/db/word-lessons";
import { compareSpelling, type SpellingPart } from "@/lib/games/word-guess/types";
import { cn } from "@/lib/utils";

// A learning session of Word Guess, played as a flight to the next city. Each word goes through four steps:
// guess, build, write, learn. Words that were written wrong come back at the end to be written once more.
// The letter board stays in the same place in every step, so the player always looks at the word.

const STEPS = ["Guess", "Build", "Write", "Learn"] as const;
type Step = (typeof STEPS)[number];
type Place = { index: number; step: Step; review: boolean };

const offline = (): LessonResult => ({ ok: false, error: "Couldn't reach the server. Please try again." });

/** Where to go on: the first new word, then the words to repeat. Null when the session is finished. */
function nextPlace(items: LessonItem[]): Place | null {
  const fresh = items.findIndex((item) => !item.learned);
  if (fresh >= 0) return { index: fresh, step: "Guess", review: false };
  const again = items.findIndex((item) => item.misses > 0 && !item.reviewed);
  return again >= 0 ? { index: again, step: "Write", review: true } : null;
}

/** Right answers in a row. A step reports each answer; a mistake or help starts again from 0. */
type Row = { count: number; best: number };
type StepProps = { item: LessonItem; row: number; onAnswer: (clean: boolean) => void; onDone: () => void };

export function WordLesson({ first }: { first: LessonView }) {
  const [lesson, setLesson] = useState(first);
  const [place, setPlace] = useState(() => nextPlace(first.items));
  const [row, setRow] = useState<Row>({ count: 0, best: 0 });
  const [pending, start] = useTransition();
  const still = useReducedMotion();
  const sound = useSound();
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  /** On a small phone a step can be scrolled down. The next one starts at the top of the game. */
  const go = (next: Place | null) => {
    setPlace(next);
    stage.current?.scrollIntoView({ block: "nearest" });
  };
  const goTo = (step: Step) => place && go({ ...place, step });
  const answer = (clean: boolean) =>
    setRow((old) => {
      const count = clean ? old.count + 1 : 0;
      return { count, best: Math.max(old.best, count) };
    });

  const more = () =>
    start(async () => {
      const result = await nextLessonAction(lesson.level).catch(offline);
      if (!result.ok) return void toast.error(result.error);
      setLesson(result.lesson);
      setPlace(nextPlace(result.lesson.items));
      setRow({ count: 0, best: 0 });
    });

  if (!place) return <Landing lesson={lesson} bestRow={row.best} pending={pending} onMore={more} />;

  const item = lesson.items[place.index];
  const step = STEPS.indexOf(place.step);
  const learned = lesson.items.filter((one) => one.learned).length;
  // A learned word counts fully, the word in play by its steps. The last piece waits for the words to repeat.
  const progress = place.review || place.step === "Learn" ? learned / lesson.items.length : (learned + step / STEPS.length) / lesson.items.length;
  const xp = lesson.items.reduce((sum, one) => sum + (one.reward?.xp ?? 0), 0);
  const shared = { item, row: row.count, onAnswer: answer };

  return (
    <section aria-label="Word Guess" className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-[#14234d] shadow-lift">
      {/* The sky: the morning comes up as the plane gets closer. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(80%_60%_at_50%_0%,rgba(49,88,200,0.55),transparent_70%)]" />
      <motion.div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-[linear-gradient(transparent,rgba(176,98,122,0.45)_65%,rgba(240,163,90,0.7))]" initial={false} animate={{ opacity: progress }} transition={{ duration: still ? 0 : 1.2 }} />

      <div ref={stage} className="scroll-mt-20 space-y-4 px-4 pt-5 sm:px-8 sm:pt-7">
        <RouteBar flight={lesson.flight} stops={lesson.items.length} progress={progress} />
        <div className="flex min-h-10 items-center justify-between gap-3 text-sm font-semibold">
          <p>{place.review ? "Once more" : `Word ${place.index + 1} of ${lesson.items.length}`}</p>
          <div className="flex items-center gap-3">
            <AnimatePresence>
              {row.count > 1 && (
                <motion.p
                  key={row.count}
                  initial={still ? false : { scale: 1.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0 } }}
                  transition={{ type: "spring", stiffness: 400, damping: 14 }}
                  className="inline-flex items-center gap-1 text-[#ffc861]"
                >
                  <Flame aria-hidden="true" className="size-5 fill-current" />
                  {row.count} in a row
                </motion.p>
              )}
            </AnimatePresence>
            <motion.p key={xp} initial={still || !xp ? false : { scale: 1.5 }} animate={{ scale: 1 }} className="inline-flex items-center gap-1 tabular-nums">
              <Sparkles aria-hidden="true" className="size-4 text-[#ffc861]" />
              {xp} XP
            </motion.p>
            <button type="button" aria-pressed={sound} aria-label="Game sounds" title={sound ? "Turn sounds off" : "Turn sounds on"} onClick={() => setSound(!sound)} className="grid size-10 place-items-center rounded-full border border-white/20 outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white">
              {sound ? <Volume2 aria-hidden="true" className="size-4" /> : <VolumeX aria-hidden="true" className="size-4" />}
            </button>
          </div>
        </div>
      </div>

      <div className="min-h-[29rem] px-4 pb-8 pt-3 sm:px-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${lesson.id}-${place.index}-${place.review}-${place.step}`}
            initial={still ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={still ? undefined : { opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="mx-auto max-w-2xl"
          >
            {place.step === "Guess" && <GuessStep {...shared} onDone={() => goTo("Build")} />}
            {place.step === "Build" && <BuildStep {...shared} onDone={() => goTo("Write")} />}
            {place.step === "Write" && <WriteStep {...shared} lessonId={lesson.id} index={place.index} review={place.review} onSaved={setLesson} onDone={() => goTo("Learn")} />}
            {place.step === "Learn" && <LearnStep item={item} review={place.review} last={!nextPlace(lesson.items)} onDone={() => go(nextPlace(lesson.items))} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

const primary =
  "inline-flex h-13 items-center justify-center gap-2 rounded-full bg-highlight px-8 font-bold text-navy outline-none transition-transform hover:scale-[1.03] focus-visible:ring-4 focus-visible:ring-white/60 active:scale-95 disabled:opacity-50";
const quiet =
  "inline-flex h-11 items-center gap-2 rounded-full border border-white/25 px-4 text-sm font-semibold outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50";
/** A key that goes down when it is pressed. */
const keyCap =
  "bg-white text-navy shadow-[0_5px_0_#a9b7de] outline-none transition-[transform,box-shadow,background-color] hover:bg-[#eef2ff] focus-visible:ring-4 focus-visible:ring-highlight active:translate-y-1 active:shadow-[0_1px_0_#a9b7de]";

const toFlaps = (word: string, tone?: Flap["tone"]): Flap[] => [...word].map((letter) => ({ letter, tone }));
const emptyFlaps = (word: string): Flap[] => [...word].map(() => ({ letter: "" }));

/** What to do now, and the Bangla meaning. Gets the focus, so a screen reader reads the new step. */
function Task({ title, item }: { title: string; item: LessonItem }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return (
    <header className="text-center">
      <h2 ref={heading} tabIndex={-1} className="font-semibold text-white/80 outline-none">{title}</h2>
      <p lang="bn" className="text-3xl font-bold sm:text-4xl">{item.word.meaningBn}</p>
    </header>
  );
}

function Listen({ text }: { text: string }) {
  return (
    <button type="button" onClick={() => say(text)} className={quiet}>
      <Volume2 aria-hidden="true" className="size-4" />
      Listen
    </button>
  );
}

/** The example with a gap where the word is. Null when the example doesn't have the word. */
function gapSentence({ word, example }: LessonItem["word"]) {
  const parts = example.split(new RegExp(`\\b${word}\\b`, "i"));
  return parts.length > 1 ? parts.join("_____") : null;
}

/** Praise that grows with the answers in a row. */
const praise = (row: number) => (row >= 10 ? "Unstoppable!" : row >= 6 ? "On fire!" : row >= 3 ? "Great!" : "Yes!");

const inOtherBox = (event: KeyboardEvent) => event.ctrlKey || event.metaKey || event.altKey || (event.target instanceof Element && Boolean(event.target.closest("input, textarea, select, [contenteditable], [role=dialog]")));

// Step 1: which word has this meaning?
function GuessStep({ item, row, onAnswer, onDone }: StepProps) {
  const [wrong, setWrong] = useState<string[]>([]);
  const [found, setFound] = useState(false);
  const still = useReducedMotion();
  const answer = item.word.word;
  const clue = gapSentence(item.word) ?? item.word.meaning;

  function choose(word: string) {
    if (found || wrong.includes(word)) return;
    if (word !== answer) {
      chime("wrong");
      onAnswer(false);
      setWrong([...wrong, word]);
      return;
    }
    chime("right", row);
    say(word);
    if (!wrong.length) onAnswer(true);
    setFound(true);
  }

  // 1, 2 and 3 on a real keyboard.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const option = item.options[Number(event.key) - 1];
      if (option && !inOtherBox(event)) choose(option.word);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="space-y-5">
      <Task title="Which English word means this?" item={item} />
      <FlapBoard roll flaps={found ? toFlaps(answer, "right") : emptyFlaps(answer)} />
      {clue && <p className="text-center text-lg sm:text-xl">{clue}</p>}
      <ul className="grid gap-3 sm:grid-cols-3">
        {item.options.map((option, i) => {
          const right = found && option.word === answer;
          const missed = wrong.includes(option.word);
          return (
            <motion.li key={option.word} animate={missed && !still ? { x: [0, -9, 9, -6, 6, 0] } : undefined} transition={{ duration: 0.35 }}>
              <button
                type="button"
                disabled={missed || found}
                onClick={() => choose(option.word)}
                className={cn(
                  "relative flex min-h-16 w-full flex-col items-center justify-center rounded-2xl px-3 py-2 text-xl font-bold",
                  right ? "bg-emerald-600 text-white" : missed ? "bg-white/10 text-white/80" : found ? "bg-white/10 text-white/50" : keyCap,
                )}
              >
                {option.word}
                {missed && <span lang="bn" className="text-base font-normal">{option.meaningBn}</span>}
                {!found && !missed && <kbd aria-hidden="true" className="absolute left-3 top-2 hidden font-sans text-xs font-semibold text-navy/50 lg:block">{i + 1}</kbd>}
              </button>
            </motion.li>
          );
        })}
      </ul>
      <Feedback>{found ? <>{praise(row)} It&apos;s <b>{answer}</b>.</> : wrong.length ? "That word means something else. Try another one." : null}</Feedback>
      {found && <NextButton onClick={onDone}>Build the word</NextButton>}
    </div>
  );
}

function Feedback({ children }: { children: ReactNode }) {
  return <p role="status" className="min-h-7 text-center text-lg font-semibold">{children}</p>;
}

/** Takes the focus, so Enter on the keyboard goes on. */
function NextButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <div className="flex justify-center">
      <button type="button" autoFocus onClick={onClick} className={primary}>
        {children}
        <ArrowRight aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}

// Step 2: put the mixed letters in order, by tapping or on the keyboard.
function BuildStep({ item, row, onAnswer, onDone }: StepProps) {
  const answer = item.word.word;
  /** For each place of the word: the number of the letter tile in it. */
  const [slots, setSlots] = useState<(number | null)[]>(() => [...answer].map(() => null));
  /** No mistake and no help so far. */
  const [clean, setClean] = useState(true);
  const still = useReducedMotion();
  const full = slots.every((tile) => tile !== null);
  const rightAt = (tiles: (number | null)[], place: number) => tiles[place] !== null && item.letters[tiles[place]] === answer[place];
  const isRight = (place: number) => rightAt(slots, place);
  const done = full && [...answer].every((_, place) => isRight(place));

  const put = useCallback(
    (tile: number) => {
      const place = slots.indexOf(null);
      if (place < 0 || slots.includes(tile)) return;
      const next = slots.map((old, i) => (i === place ? tile : old));
      setSlots(next);
      if (next.includes(null)) return chime("tap", place * 2);
      const right = next.every((one, i) => item.letters[one!] === answer[i]);
      chime(right ? "right" : "wrong", right ? row : 0);
      if (right) say(answer);
      if (!right) setClean(false);
      if (!right || clean) onAnswer(right);
    },
    [slots, item.letters, answer, row, clean, onAnswer],
  );
  const takeBack = (place: number) => !done && setSlots(slots.map((tile, i) => (i === place ? null : tile)));

  /** Keeps the letters that are right and puts the next right one in. */
  function help() {
    const kept = slots.map((tile, place) => (isRight(place) ? tile : null));
    const place = kept.indexOf(null);
    kept[place] = item.letters.findIndex((letter, tile) => letter === answer[place] && !kept.includes(tile));
    setSlots(kept);
    if (clean) onAnswer(false);
    setClean(false);
    chime(kept.includes(null) ? "tap" : "right");
    if (!kept.includes(null)) say(answer);
  }

  // Letters and Backspace on a real keyboard. Leaves typing in other boxes (like the chat) alone.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (done || inOtherBox(event)) return;
      if (event.key === "Backspace") {
        const last = slots.findLastIndex((tile) => tile !== null);
        setSlots(slots.map((tile, i) => (i === last ? null : tile)));
        return;
      }
      const tile = item.letters.findIndex((letter, i) => letter === event.key.toLowerCase() && !slots.includes(i));
      if (tile >= 0) put(tile);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done, slots, item.letters, put]);

  const cap = "@container flex aspect-[3/4] w-full items-center justify-center rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-highlight";
  const glyph = "font-accent text-[88cqw] font-bold uppercase leading-none";
  const grid = { gridTemplateColumns: `repeat(${answer.length}, minmax(0, 4.5rem))` };
  const fly = still ? { duration: 0 } : { type: "spring" as const, stiffness: 500, damping: 32 };
  return (
    <div className="space-y-5">
      <Task title="Tap the letters in the right order" item={item} />
      {done ? (
        <FlapBoard flaps={toFlaps(answer, "right")} />
      ) : (
        <LayoutGroup id={`build-${item.word.word}`}>
          <motion.ol animate={full && !still ? { x: [0, -9, 9, -6, 6, 0] } : { x: 0 }} transition={{ duration: 0.35 }} aria-label="Your word" className="mx-auto grid w-full justify-center gap-1 rounded-2xl bg-[#080f22] p-2 shadow-[inset_0_2px_12px_rgb(0_0_0/0.6),0_1px_0_rgb(255_255_255/0.12)] sm:w-fit sm:gap-1.5 sm:p-3" style={grid}>
            {slots.map((tile, place) => (
              <li key={place} className="w-[4.5rem] max-w-full rounded-lg bg-[#18264d]">
                {tile === null ? (
                  <span role="img" aria-label={`Place ${place + 1}, empty`} className={cn(cap, place === slots.indexOf(null) && "outline-2 -outline-offset-2 outline-highlight")} />
                ) : (
                  <motion.button
                    layoutId={`tile-${tile}`}
                    transition={fly}
                    type="button"
                    onClick={() => takeBack(place)}
                    aria-label={`${item.letters[tile]}, place ${place + 1}${full ? (isRight(place) ? ", right" : ", wrong place") : ""}`}
                    className={cn(cap, full ? (isRight(place) ? "bg-emerald-600 text-white" : "bg-rose-600 text-white") : "bg-white text-navy")}
                  >
                    <span className={glyph}>{item.letters[tile]}</span>
                  </motion.button>
                )}
              </li>
            ))}
          </motion.ol>
          <ul aria-label="Letters" className="grid justify-center gap-2 px-2 pt-2" style={grid}>
            {item.letters.map((letter, tile) => (
              <li key={tile} className="w-[4.5rem] max-w-full">
                {slots.includes(tile) ? (
                  <span className={cn(cap, "border-2 border-dashed border-white/15")} />
                ) : (
                  <motion.button layoutId={`tile-${tile}`} transition={fly} type="button" onClick={() => put(tile)} aria-label={letter} className={cn(cap, keyCap)}>
                    <span className={glyph}>{letter}</span>
                  </motion.button>
                )}
              </li>
            ))}
          </ul>
        </LayoutGroup>
      )}
      <Feedback>{done ? `${praise(row)} Now write it by yourself.` : full ? "Almost! Tap the red letters to take them back." : null}</Feedback>
      {done ? (
        <NextButton onClick={onDone}>Write the word</NextButton>
      ) : (
        <div className="flex flex-wrap justify-center gap-2">
          <Listen text={answer} />
          <button type="button" onClick={help} className={quiet}>
            <Lightbulb aria-hidden="true" className="size-4 text-[#ffc861]" />
            Help me
          </button>
        </div>
      )}
    </div>
  );
}

type WriteProps = StepProps & { lessonId: string; index: number; review: boolean; onSaved: (lesson: LessonView) => void };

// Step 3: write the word alone, straight onto the board. A wrong spelling shows what to fix.
function WriteStep({ lessonId, index, item, row, review, onAnswer, onSaved, onDone }: WriteProps) {
  const answer = item.word.word;
  const [typed, setTyped] = useState("");
  const [parts, setParts] = useState<SpellingPart[] | null>(null);
  const [misses, setMisses] = useState(0);
  const [showWord, setShowWord] = useState(false);
  const [pending, start] = useTransition();
  const still = useReducedMotion();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus({ preventScroll: true }), []);

  /** Sends the word to the server. An empty word means "show me". */
  function send(word: string) {
    start(async () => {
      const result = await spellAction(lessonId, index, word).catch(offline);
      if (!result.ok) return void toast.error(result.error);
      onSaved(result.lesson);
      if (word === answer) {
        chime("right", row);
        if (!misses && !showWord && !parts) onAnswer(true);
        onDone();
        return;
      }
      onAnswer(false);
      setMisses(misses + 1);
      if (word) {
        chime("wrong");
        setParts(compareSpelling(word, answer));
        setShowWord(false);
      } else {
        setParts(null);
        setShowWord(true);
        say(answer);
      }
      setTyped("");
      input.current?.focus();
    });
  }

  // From the second mistake on, the board shows the right letters too.
  const showLetters = misses > 1;
  const flaps: Flap[] = typed
    ? Array.from({ length: Math.max(answer.length, typed.length) }, (_, i) => ({ letter: typed[i] ?? "", tone: i === typed.length ? "next" : "plain" }))
    : showWord
      ? toFlaps(answer)
      : parts
        ? parts.map(({ kind, typed: letter, letter: fix }) => ({ letter: letter || (showLetters ? fix : "?"), tone: kind, fix: showLetters && kind === "wrong" ? fix : undefined }))
        : emptyFlaps(answer).map((flap, i) => (i === 0 ? { ...flap, tone: "next" } : flap));

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        const word = typed.toLowerCase();
        if (word && !pending) send(word);
      }}
    >
      <Task title={review ? "You missed this one before. Write it again" : "Write the word by yourself"} item={item} />
      {/* The real text box lies over the board, so phones open their keyboard when the board is tapped. */}
      <motion.div key={misses} animate={parts && !typed && !still ? { x: [0, -9, 9, -6, 6, 0] } : undefined} transition={{ duration: 0.35 }} className="relative mx-auto w-fit max-w-full rounded-2xl focus-within:ring-4 focus-within:ring-highlight/70">
        <FlapBoard flaps={flaps} />
        <input
          ref={input}
          value={typed}
          onChange={(event) => {
            const next = event.target.value.replace(/[^a-z]/gi, "");
            if (next.length > typed.length) chime("tap", next.length * 2);
            setTyped(next);
            setShowWord(false);
          }}
          maxLength={12}
          aria-label="Write the word"
          aria-describedby="write-help"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="done"
          className="absolute inset-0 size-full cursor-text text-base opacity-0"
        />
      </motion.div>
      <div id="write-help" role="status" className="min-h-7 text-center text-lg font-semibold">
        {typed ? null : showWord ? (
          <p>Look at it: <span className="sr-only">{answer}. </span>it hides when you start writing.</p>
        ) : parts ? (
          <SpellingHelp parts={parts} showLetters={showLetters} />
        ) : (
          <p className="font-normal text-white/80">{answer.length} letters. Start typing.</p>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="submit" disabled={pending || !typed} className={cn(primary, "h-11")}>
          <Check aria-hidden="true" className="size-5" />
          {pending ? "Checking…" : "Check"}
        </button>
        <Listen text={answer} />
        <button type="button" disabled={pending} onClick={() => send("")} className={quiet}>
          <Eye aria-hidden="true" className="size-4" />
          Show me
        </button>
      </div>
    </form>
  );
}

/** Says in words what the colours on the board mean. */
function SpellingHelp({ parts, showLetters }: { parts: SpellingPart[]; showLetters: boolean }) {
  const has = (kind: SpellingPart["kind"]) => parts.some((part) => part.kind === kind);
  const tips = [
    has("missing") && "A letter is missing in the yellow place.",
    has("wrong") && "Change the red letter.",
    has("extra") && "Take out the crossed letter.",
  ].filter(Boolean);
  const describe = ({ kind, typed, letter }: SpellingPart) =>
    kind === "right" ? typed : kind === "extra" ? `${typed}, not needed` : kind === "missing" ? `missing letter${showLetters ? ` ${letter}` : ""}` : `${typed}, wrong${showLetters ? `, should be ${letter}` : ""}`;
  return (
    <p>
      <span className="sr-only">{parts.map(describe).join("; ")}. </span>
      {tips.join(" ")} Then write the whole word again.
    </p>
  );
}

// Step 4: the word, an example and a synonym.
function LearnStep({ item, review, last, onDone }: { item: LessonItem; review: boolean; last: boolean; onDone: () => void }) {
  const { word, reward } = item;
  const still = useReducedMotion();
  return (
    <div className="space-y-5">
      <Task title={review ? "You remembered it!" : item.misses === 0 ? "Right the first time!" : "Well done!"} item={item} />
      <div className="relative">
        <FlapBoard flaps={toFlaps(word.word, "right")} />
        <p className="sr-only">{word.word}</p>
        {!review && reward && (
          <motion.p
            initial={still ? false : { y: 30, scale: 0.4, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.15 }}
            className="mx-auto -mt-3 w-fit rounded-full bg-highlight px-4 py-1 font-bold text-navy shadow-lift"
          >
            +{reward.xp} XP
          </motion.p>
        )}
      </div>
      <div className="text-center">
        {word.meaning && <p className="text-lg font-semibold">{word.meaning}</p>}
        {word.example && <p className="text-white/85">&ldquo;{word.example}&rdquo;</p>}
      </div>
      {word.synonym && (
        <motion.div
          initial={still ? false : { rotateX: -90, opacity: 0 }}
          animate={{ rotateX: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 160, damping: 15, delay: 0.35 }}
          style={{ transformPerspective: 700 }}
          className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 text-navy sm:px-6"
        >
          <div>
            <p className="text-sm">Synonym: a word with a similar meaning</p>
            <p className="font-heading text-2xl font-extrabold">
              {word.synonym} {word.synonymBn && <span lang="bn" className="text-lg font-normal">({word.synonymBn})</span>}
            </p>
          </div>
          <button type="button" onClick={() => say(word.synonym)} aria-label={`Listen to ${word.synonym}`} className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary text-royal outline-none hover:bg-accent focus-visible:ring-4 focus-visible:ring-ring">
            <Volume2 aria-hidden="true" className="size-5" />
          </button>
        </motion.div>
      )}
      {!review && reward && (reward.leveledUp || reward.newBadges.length > 0) && (
        <div className="flex justify-center">
          <RewardChips level={reward.leveledUp ? reward.level : null} badges={reward.newBadges} />
        </div>
      )}
      <NextButton onClick={onDone}>{last ? "Land" : "Next word"}</NextButton>
    </div>
  );
}
