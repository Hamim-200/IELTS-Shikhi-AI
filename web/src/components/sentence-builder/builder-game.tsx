"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { Lightbulb, RotateCcw } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion, type PanInfo } from "motion/react";
import { toast } from "sonner";
import { checkSentenceAction, nextBuildAction } from "@/app/games/sentence-builder/actions";
import { Bangla, Feedback, inOtherBox, Listen, NextButton, PlayBar, praise, primary, quiet, useQuietExit, useRow } from "@/components/games/play-kit";
import { chime, say } from "@/components/learning/lesson/sound";
import { BuildingDone } from "@/components/sentence-builder/building-done";
import { Site } from "@/components/sentence-builder/site";
import { RewardChips } from "@/components/word-guess/reward-chips";
import type { BuildItem, BuildResult, SentenceBuild } from "@/lib/db/sentence-builds";
import { buildingAt } from "@/lib/games/sentence-builder/town";
import { rightFromStart } from "@/lib/games/sentence-builder/types";
import { cn } from "@/lib/utils";

// One building of Sentence Builder: look at the plan (one grammar pattern), then build five sentences from bricks.
// Each right sentence is a floor. Sentences with a mistake come back at the end to be built once more.

const offline = (): BuildResult => ({ ok: false, error: "Couldn't reach the server. Please try again." });

/** plan: the pattern. A place is a sentence. null: the building is finished. */
type Place = "plan" | { index: number; repair: boolean } | null;

function nextPlace(items: BuildItem[]): Exclude<Place, "plan"> {
  const fresh = items.findIndex((item) => !item.built);
  if (fresh >= 0) return { index: fresh, repair: false };
  const again = items.findIndex((item) => item.misses > 0 && !item.fixed);
  return again >= 0 ? { index: again, repair: true } : null;
}

export function BuilderGame({ first }: { first: SentenceBuild }) {
  const [build, setBuild] = useState(first);
  const [place, setPlace] = useState<Place>(() => (first.items[0].built ? nextPlace(first.items) : "plan"));
  const { row, bestRow, answer, resetRow } = useRow();
  const [pending, start] = useTransition();
  const still = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  useQuietExit();

  const go = (next: Place) => {
    setPlace(next);
    stage.current?.scrollIntoView({ block: "nearest" });
  };
  const more = () =>
    start(async () => {
      const result = await nextBuildAction(build.level).catch(offline);
      if (!result.ok) return void toast.error(result.error);
      setBuild(result.build);
      setPlace("plan");
      resetRow();
    });

  if (!place) return <BuildingDone build={build} bestRow={bestRow} pending={pending} onMore={more} />;

  const type = buildingAt(build.town.length);
  const floors = build.items.filter((item) => item.built).length;
  const xp = build.items.reduce((sum, item) => sum + (item.reward?.xp ?? 0), 0);
  const label = place === "plan" ? `New building: ${type.name}` : place.repair ? "Repair" : `Sentence ${place.index + 1} of ${build.items.length}`;

  return (
    <section aria-label="Sentence Builder" className="overflow-hidden rounded-3xl bg-white text-navy shadow-lift">
      <div ref={stage} className="scroll-mt-20 bg-[linear-gradient(#a9d8ff,#ffe1ea)]">
        <Site type={type} floors={floors} />
      </div>
      <div className="px-4 pb-7 pt-2 sm:px-8">
        <PlayBar label={label} row={row} xp={xp} accent="text-[#b3431e]" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${build.id}-${place === "plan" ? place : `${place.index}-${place.repair}`}`}
            initial={still ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={still ? undefined : { opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="mx-auto mt-2 max-w-3xl"
          >
            {place === "plan" ? (
              <Plan pattern={build.pattern} onDone={() => go(nextPlace(build.items))} />
            ) : (
              <SentenceStep build={build} index={place.index} repair={place.repair} row={row} onAnswer={answer} onSaved={setBuild} onDone={() => go(nextPlace(build.items))} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

/** What to do now. Gets the focus, so a screen reader reads the new step. */
function Task({ children }: { children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return <h2 ref={heading} tabIndex={-1} className="text-center outline-none">{children}</h2>;
}

/** The pattern as an architect's plan, with the parts of the sentence in order. */
function Plan({ pattern, onDone }: { pattern: SentenceBuild["pattern"]; onDone: () => void }) {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[#1f4fc0] bg-[linear-gradient(rgb(255_255_255/0.12)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.12)_1px,transparent_1px)] bg-[size:20px_20px] p-5 text-white sm:p-8">
        <Task><span className="font-heading text-2xl font-extrabold sm:text-3xl">{pattern.name}</span></Task>
        <ol className="mt-5 flex flex-wrap items-stretch justify-center gap-2 sm:gap-3">
          {pattern.parts.map((part, i) => (
            <li key={i} className="flex items-center gap-2 sm:gap-3">
              {i > 0 && <span aria-hidden="true" className="text-2xl font-bold">+</span>}
              <button type="button" onClick={() => say(part.en.replaceAll(" / ", ", "), part.bn)} className="grid h-full place-content-center rounded-md border-2 border-dashed border-white bg-[#1f4fc0] px-3 py-2 text-center outline-none hover:brightness-110 focus-visible:ring-4 focus-visible:ring-highlight">
                <span className="text-lg font-bold leading-tight sm:text-xl">{part.en}</span>
                {part.bn && <span lang="bn" className="text-sm sm:text-base">{part.bn}</span>}
              </button>
            </li>
          ))}
        </ol>
        <p className="mx-auto mt-5 max-w-xl text-balance text-center text-lg">{pattern.tip}</p>
      </div>
      <NextButton onClick={onDone}>Start building</NextButton>
    </div>
  );
}

const brickShape = "min-h-12 select-none rounded-md px-3.5 text-lg font-bold sm:min-h-14 sm:px-5 sm:text-xl";
const brickLoose =
  "cursor-grab touch-none bg-[#c4432a] text-white shadow-[inset_0_2px_0_rgb(255_255_255/0.25),0_5px_0_#7f2514] outline-none hover:bg-[#d04b30] focus-visible:ring-4 focus-visible:ring-[#1f4fc0] active:cursor-grabbing";

type StepProps = {
  build: SentenceBuild;
  index: number;
  repair: boolean;
  row: number;
  onAnswer: (clean: boolean) => void;
  onSaved: (build: SentenceBuild) => void;
  onDone: () => void;
};

function SentenceStep({ build, index, repair, row, onAnswer, onSaved, onDone }: StepProps) {
  const item = build.items[index];
  const sentence = item.bricks.join(" ");
  /** The bricks on the wall, by their number in the yard. */
  const [placed, setPlaced] = useState<number[]>([]);
  /** No mistake and no help so far. */
  const [clean, setClean] = useState(true);
  const [failed, setFailed] = useState(false);
  const [saving, start] = useTransition();
  const still = useReducedMotion();
  const wall = useRef<HTMLOListElement>(null);
  /** True while a brick is pulled, so letting it go isn't also a tap. */
  const pulled = useRef(false);

  const texts = placed.map((brick) => item.yard[brick]);
  const full = placed.length === item.bricks.length;
  const good = rightFromStart(texts, item.bricks);
  const right = full && good === item.bricks.length;
  const wrong = full && !right;
  const saved = right && (repair ? item.fixed : item.built);
  const reward = repair ? null : item.reward;

  const send = (bricks: string[] | null) =>
    start(async () => {
      const result = await checkSentenceAction(build.id, index, bricks).catch(offline);
      if (result.ok) onSaved(result.build);
      else toast.error(result.error);
      if (bricks) setFailed(!result.ok);
    });

  function lay(brick: number) {
    if (full || placed.includes(brick)) return;
    const next = [...placed, brick];
    setPlaced(next);
    say(item.yard[brick]);
    if (next.length < item.bricks.length) return chime("tap", next.length * 2);
    finish(next, clean);
  }

  function finish(next: number[], stillClean: boolean) {
    const bricks = next.map((brick) => item.yard[brick]);
    const ok = rightFromStart(bricks, item.bricks) === item.bricks.length;
    chime(ok ? "right" : "wrong", ok ? row : 0);
    if (ok) {
      say(sentence);
      if (stillClean) onAnswer(true);
    } else {
      if (stillClean) onAnswer(false);
      setClean(false);
    }
    // Only the first mistake counts, and the last, right try.
    if (ok || stillClean) send(bricks);
  }

  /** Every tap on a brick says its word. In a finished sentence that is all it does. */
  function tapPlaced(brick: number) {
    say(item.yard[brick]);
    if (wrong) again();
    else if (!right) setPlaced(placed.filter((one) => one !== brick));
  }
  /** Keeps the bricks that are right, and puts the others back in the yard. */
  const again = () => setPlaced(placed.slice(0, good));

  /** Keeps what is right and lays the next right brick. */
  function help() {
    const kept = placed.slice(0, good);
    const brick = item.yard.findIndex((text, i) => text === item.bricks[good] && !kept.includes(i));
    const next = [...kept, brick];
    if (clean) {
      onAnswer(false);
      send(null);
    }
    setClean(false);
    setPlaced(next);
    say(item.yard[brick]);
    if (next.length === item.bricks.length) finish(next, false);
    else chime("tap", next.length * 2);
  }

  /** A brick that was pulled onto the wall stays there. */
  function drop(brick: number, info: PanInfo) {
    const box = wall.current?.getBoundingClientRect();
    const x = info.point.x - window.scrollX;
    const y = info.point.y - window.scrollY;
    if (box && x > box.left && x < box.right && y > box.top - 24 && y < box.bottom + 24) lay(brick);
    setTimeout(() => (pulled.current = false));
  }

  // The keys 1 to 9 lay a brick, and Backspace takes the last one off.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (right || inOtherBox(event)) return;
      if (event.key === "Backspace") return wrong ? again() : setPlaced(placed.slice(0, -1));
      const brick = Number(event.key) - 1;
      if (brick >= 0 && brick < item.yard.length) lay(brick);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const fly = still ? { duration: 0 } : { type: "spring" as const, stiffness: 480, damping: 34 };
  return (
    <div className="space-y-4">
      <Task>
        <span className="block text-base font-semibold text-navy/75">{repair ? "You missed this one before. Build it again" : "Build this sentence. One brick doesn't belong"}</span>
        <Bangla text={item.bangla} className="mt-1 text-balance text-2xl font-bold sm:text-3xl" />
      </Task>
      <LayoutGroup id={`${build.id}-${index}-${repair}`}>
        <motion.ol
          ref={wall}
          aria-label="Your sentence"
          animate={wrong && !still ? { x: [0, -9, 9, -6, 6, 0] } : { x: 0 }}
          transition={{ duration: 0.35 }}
          className={cn("flex min-h-20 flex-wrap content-center items-center justify-center gap-1.5 rounded-2xl border-b-8 bg-[#eceaf3] p-3 transition-colors sm:min-h-24 sm:p-4", right ? "border-emerald-700" : "border-[#b9b4cc]")}
        >
          {placed.map((brick, i) => (
            <li key={brick}>
              <motion.button
                layoutId={`brick-${brick}`}
                transition={fly}
                type="button"
                onClick={() => tapPlaced(brick)}
                aria-label={`${item.yard[brick]}, brick ${i + 1}${full ? (i < good ? ", right" : i === good ? ", wrong" : "") : ""}`}
                className={cn(
                  brickShape,
                  "outline-none focus-visible:ring-4 focus-visible:ring-[#1f4fc0]",
                  full && i < good ? "bg-emerald-700 text-white"
                  : full && i === good ? "bg-[repeating-linear-gradient(135deg,#ffd23f_0_12px,#fff0b3_12px_24px)] text-navy ring-3 ring-navy"
                  : full ? "bg-[#d9d5e6] text-navy/75"
                  : "bg-[#c4432a] text-white shadow-[inset_0_2px_0_rgb(255_255_255/0.25)]",
                )}
              >
                {item.yard[brick]}
              </motion.button>
            </li>
          ))}
          {!full && <li aria-hidden="true" className={cn(brickShape, "grid place-items-center border-2 border-dashed border-navy/45 text-navy/70")}>{placed.length + 1}</li>}
        </motion.ol>

        {!right && (
          <ul aria-label="Bricks" className="flex flex-wrap justify-center gap-x-2 gap-y-3.5 pt-1">
            {item.yard.map((text, brick) => (
              <li key={brick} className="relative">
                {placed.includes(brick) ? (
                  <span aria-hidden="true" className={cn(brickShape, "block border-2 border-dashed border-navy/15")}><span className="invisible">{text}</span></span>
                ) : (
                  <motion.button
                    layoutId={`brick-${brick}`}
                    transition={fly}
                    type="button"
                    disabled={full}
                    drag={!full}
                    dragSnapToOrigin
                    whileDrag={{ scale: 1.08, zIndex: 30 }}
                    onDragStart={() => (pulled.current = true)}
                    onDragEnd={(_, info) => drop(brick, info)}
                    onClick={() => !pulled.current && lay(brick)}
                    className={cn(brickShape, brickLoose, "relative disabled:opacity-60")}
                  >
                    {text}
                    {brick < 9 && <kbd aria-hidden="true" className="absolute left-1 top-0.5 hidden font-sans text-[0.65rem] font-semibold text-white/85 lg:block">{brick + 1}</kbd>}
                  </motion.button>
                )}
              </li>
            ))}
          </ul>
        )}
      </LayoutGroup>

      <Feedback>
        {right ? (
          <>{clean ? praise(row) : "That's it!"} {reward && <span className="ml-1 inline-block rounded-full bg-highlight px-3 py-0.5">+{reward.xp} XP</span>}</>
        ) : wrong ? (
          <>{good ? `The first ${good === 1 ? "brick is" : `${good} bricks are`} right.` : "Look for the brick with the capital letter."} Change <b>{texts[good]}</b>.</>
        ) : null}
      </Feedback>

      {right ? (
        <>
          {reward && (reward.leveledUp || reward.newBadges.length > 0) && (
            <div className="flex justify-center rounded-full bg-secondary py-2"><RewardChips level={reward.leveledUp ? reward.level : null} badges={reward.newBadges} /></div>
          )}
          <div className="flex justify-center"><Listen text={sentence} /></div>
          {saved ? (
            <NextButton onClick={onDone}>{nextPlace(build.items) ? "Next sentence" : "Finish the building"}</NextButton>
          ) : failed ? (
            <div className="flex justify-center"><button type="button" disabled={saving} onClick={() => send(texts)} className={primary}>Save again</button></div>
          ) : (
            <p className="h-13 content-center text-center text-navy/75">Placing the floor…</p>
          )}
        </>
      ) : (
        <div className="flex flex-wrap justify-center gap-2">
          {wrong && (
            <button type="button" autoFocus onClick={again} className={cn(primary, "h-11 px-6")}>
              <RotateCcw aria-hidden="true" className="size-4" />
              Try again
            </button>
          )}
          {!wrong && <Listen text={sentence} />}
          <button type="button" onClick={help} className={quiet}>
            <Lightbulb aria-hidden="true" className="size-4 text-[#b3431e]" />
            Next brick
          </button>
        </div>
      )}
      <p className="text-balance text-center text-sm text-navy/75">
        {build.pattern.parts.map((part) => part.en).join(" + ")}
      </p>
    </div>
  );
}
