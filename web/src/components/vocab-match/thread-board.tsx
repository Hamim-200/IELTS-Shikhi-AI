"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Volume2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { inOtherBox } from "@/components/games/play-kit";
import { chime, say } from "@/components/learning/lesson/sound";
import { banglaRecording } from "@/lib/bangla-voice";
import { THREADS } from "@/lib/games/vocab-match/motifs";
import { ROUNDS, type Round } from "@/lib/games/vocab-match/types";
import type { GuessWord } from "@/lib/games/word-guess/types";
import { gapSentence } from "@/lib/games/word-guess/types";
import { cn } from "@/lib/utils";

// The cloth with the words on the left and their partners on the right. Players pull a thread from one side to
// the other with a finger or the mouse, tap both ends, or use the keys 1 to 5. Every card says its words when it is touched.

type Side = "left" | "right";
/** A place on the board: the side, and the number of the word. */
type Cell = { side: Side; word: number };
type Point = { x: number; y: number };

type Props = {
  round: Round;
  words: GuessWord[];
  /** The order of the words on the right side. */
  order: number[];
  joined: number[];
  /** Shows the Bangla below the sentences. */
  hints: boolean;
  onTry: (left: number, right: number) => void;
};

/** Where the end of a thread is, in percent of the space between the two sides. */
const rowMiddle = (row: number, rows: number) => ((row + 0.5) / rows) * 100;
const curve = (from: Point, to: Point) => `M${from.x} ${from.y}C${(from.x + to.x) / 2} ${from.y} ${(from.x + to.x) / 2} ${to.y} ${to.x} ${to.y}`;

function cellAt(x: number, y: number): Cell | null {
  const element = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-side]");
  return element && !element.dataset.done ? { side: element.dataset.side as Side, word: Number(element.dataset.word) } : null;
}

export function ThreadBoard({ round, words, order, joined, hints, onTry }: Props) {
  const [picked, setPicked] = useState<Cell | null>(null);
  /** The loose end of the thread that is being pulled, in percent of the middle. */
  const [end, setEnd] = useState<Point | null>(null);
  /** The last wrong pair. The number makes the same mistake move again. */
  const [torn, setTorn] = useState<{ left: number; right: number; count: number } | null>(null);
  const start = useRef<{ cell: Cell; x: number; y: number; moved: boolean } | null>(null);
  const middle = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();

  const rowOf = ({ side, word }: Cell) => (side === "left" ? word : order.indexOf(word));
  const anchor = (cell: Cell): Point => ({ x: cell.side === "left" ? 0 : 100, y: rowMiddle(rowOf(cell), words.length) });

  /** Says what is written on a card, so players who can't read English yet can play by ear. A sentence is read slowly, with a pause in place of the missing word. */
  function hear({ side, word }: Cell) {
    const card = words[word];
    if (side === "left") return say(card.word);
    if (round === "bangla") return say(card.meaningBn);
    if (round === "synonym") return say(card.synonym, card.synonymBn);
    say(joined.includes(word) ? card.example : (gapSentence(card) ?? card.example).replace("_____", "..."), hints ? card.meaningBn : "", 0.75);
  }

  /** b is the side that was touched last. */
  function join(a: Cell, b: Cell) {
    const left = a.side === "left" ? a.word : b.word;
    const right = a.side === "left" ? b.word : a.word;
    setPicked(null);
    setTorn(left === right ? null : { left, right, count: (torn?.count ?? 0) + 1 });
    hear(b); // A right pair is read aloud by the game instead.
    onTry(left, right);
  }

  /** A tap, or Enter on the keyboard. */
  function tap(cell: Cell) {
    if (picked && picked.side !== cell.side) return join(picked, cell);
    setTorn(null);
    setPicked(picked?.word === cell.word ? null : cell);
    chime("tap", rowOf(cell) * 2);
    hear(cell);
  }

  function pointerDown(event: PointerEvent<HTMLButtonElement>, cell: Cell) {
    if (event.button !== 0) return;
    start.current = { cell, x: event.clientX, y: event.clientY, moved: false };
  }

  useEffect(() => {
    const move = (event: globalThis.PointerEvent) => {
      const from = start.current;
      const box = middle.current?.getBoundingClientRect();
      if (!from || !box || joined.includes(from.cell.word)) return;
      if (!from.moved && Math.hypot(event.clientX - from.x, event.clientY - from.y) < 8) return;
      if (!from.moved) {
        from.moved = true;
        setPicked(from.cell);
        setTorn(null);
        hear(from.cell);
      }
      setEnd({ x: ((event.clientX - box.left) / box.width) * 100, y: ((event.clientY - box.top) / box.height) * 100 });
    };
    const up = (event: globalThis.PointerEvent) => {
      const from = start.current;
      start.current = null;
      setEnd(null);
      if (!from) return;
      if (event.type === "pointercancel") return setPicked(null);
      const target = cellAt(event.clientX, event.clientY);
      if (joined.includes(from.cell.word)) return hear(from.cell); // A joined card only says its words.
      if (!from.moved) return tap(from.cell);
      if (target && target.side !== from.cell.side) join(from.cell, target);
      else setPicked(null);
    };
    const key = (event: KeyboardEvent) => {
      if (inOtherBox(event)) return;
      if (event.key === "Escape") return setPicked(null);
      const row = Number(event.key) - 1;
      if (!(row >= 0 && row < words.length)) return;
      const side: Side = picked?.side === "left" ? "right" : "left";
      const word = side === "left" ? row : order[row];
      if (!joined.includes(word)) tap({ side, word });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("keydown", key);
    };
  });

  const label = (cell: Cell, row: number) => {
    const word = words[cell.word];
    const bangla = (text: string) => <span lang="bn" className="block text-base font-medium leading-snug">{text}</span>;
    const content =
      cell.side === "left" ? <span className="text-lg font-bold sm:text-2xl">{word.word}</span>
      : round === "bangla" ? <span lang="bn" className="text-lg font-bold leading-snug sm:text-2xl">{word.meaningBn}</span>
      : round === "synonym" ? <span className="text-lg font-bold leading-tight sm:text-xl">{word.synonym}{word.synonymBn && bangla(word.synonymBn)}</span>
      : <span className="text-[0.95rem] font-semibold leading-snug sm:text-lg">{joined.includes(cell.word) ? word.example : gapSentence(word)}{hints && bangla(word.meaningBn)}</span>;
    const done = joined.includes(cell.word);
    const on = !done && picked?.side === cell.side && picked.word === cell.word;
    const wrong = !done && torn?.[cell.side] === cell.word;
    const color = THREADS[cell.side === "left" || done ? cell.word : 0];
    return (
      <motion.li key={`${cell.word}-${wrong ? torn.count : 0}`} animate={wrong && !still ? { x: [0, -7, 7, -4, 4, 0] } : undefined} transition={{ duration: 0.35 }} className="py-1 sm:py-1.5">
        <button
          type="button"
          data-side={cell.side}
          data-word={cell.word}
          data-done={done || undefined}
          aria-pressed={on}
          onPointerDown={(event) => pointerDown(event, cell)}
          // The pointer is handled above. A click without one comes from the keyboard or a screen reader.
          onClick={(event) => event.detail === 0 && (done ? hear(cell) : tap(cell))}
          className={cn(
            "relative flex size-full min-h-15 select-none items-center justify-center rounded-xl py-2 text-center text-navy outline-2 -outline-offset-[6px] outline-dashed outline-navy/25 transition-[background-color,scale] focus-visible:ring-4 focus-visible:ring-white sm:min-h-16",
            cell.side === "left" ? "pl-6 pr-3.5 sm:px-8" : "pl-3.5 pr-6 sm:px-8",
            done ? "cursor-pointer" : "cursor-grab touch-none",
            wrong ? "bg-[#ffd3cf]" : done || on ? "bg-(--thread)" : "bg-[#f3f7f4] hover:bg-white",
            on && "scale-[1.04] ring-4 ring-white",
          )}
          style={{ "--thread": color } as CSSProperties}
        >
          {content}
          {/* A teacher's own Bangla has no recording, and many devices can't read it, so that card doesn't promise a sound. */}
          {(cell.side === "left" || round !== "bangla" || banglaRecording(word.meaningBn)) && <Volume2 aria-hidden="true" className={cn("absolute top-1/2 size-3.5 -translate-y-1/2 text-navy/60 sm:size-4", cell.side === "left" ? "left-2 sm:left-3" : "right-2 sm:right-3")} />}
          <kbd aria-hidden="true" className={cn("absolute top-1.5 hidden font-sans text-xs font-semibold text-navy/60 lg:block", cell.side === "left" ? "left-3" : "right-3")}>{row + 1}</kbd>
          {/* The sewing button that holds the thread. */}
          <span aria-hidden="true" className={cn("absolute top-1/2 z-10 flex size-5 -translate-y-1/2 items-center justify-center gap-0.5 rounded-full border-2 border-white/80 bg-(--thread) shadow-[0_2px_0_rgb(0_0_0/0.35)]", cell.side === "left" ? "-right-2.5" : "-left-2.5")} style={cell.side === "right" && !done ? { backgroundColor: "#dfe8e4" } : undefined}>
            <span className="size-1 rounded-full bg-navy/70" />
            <span className="size-1 rounded-full bg-navy/70" />
          </span>
        </button>
      </motion.li>
    );
  };

  return (
    <div className={cn("grid", round === "sentence" ? "grid-cols-[1fr_2.25rem_1.7fr] sm:grid-cols-[1fr_6rem_1.7fr]" : "grid-cols-[1fr_4rem_1fr] sm:grid-cols-[1fr_10rem_1fr]")}>
      <ul aria-label="Words" className="grid auto-rows-fr">{words.map((_, word) => label({ side: "left", word }, word))}</ul>
      <div ref={middle} aria-hidden="true" className="pointer-events-none relative z-10">
        {joined.map((word) => (
          <Thread key={word} path={curve(anchor({ side: "left", word }), anchor({ side: "right", word }))} color={THREADS[word]} sew={!still} />
        ))}
        {picked && end && <Thread path={curve(anchor(picked), end)} color={picked.side === "left" ? THREADS[picked.word] : "#ffffff"} />}
        {torn && (
          <motion.div key={torn.count} className="absolute inset-0" initial={{ opacity: 1 }} animate={{ opacity: 0, y: still ? 0 : 14 }} transition={{ delay: 0.35, duration: 0.4 }}>
            <Thread path={curve(anchor({ side: "left", word: torn.left }), anchor({ side: "right", word: torn.right }))} color="#ff8a80" />
          </motion.div>
        )}
      </div>
      <ul aria-label={ROUNDS[0] === round ? "Bangla meanings" : round === "synonym" ? "Synonyms" : "Sentences"} className="grid auto-rows-fr">{order.map((word, row) => label({ side: "right", word }, row))}</ul>
    </div>
  );
}

/** A line of running stitch. sew: it appears from left to right. */
function Thread({ path, color, sew }: { path: string; color: string; sew?: boolean }) {
  const line = { d: path, fill: "none", strokeLinecap: "round" as const, vectorEffect: "non-scaling-stroke" as const };
  return (
    <motion.svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="absolute inset-0 size-full overflow-visible"
      initial={sew ? { clipPath: "inset(-10% 110% -10% -10%)" } : false}
      animate={{ clipPath: "inset(-200% -500% -200% -500%)" }}
      transition={{ duration: sew ? 0.45 : 0, ease: "easeOut" }}
    >
      <path {...line} stroke="rgb(0 0 0 / 0.3)" strokeWidth={5} transform="translate(0 0.8)" />
      <path {...line} stroke={color} strokeWidth={4.5} strokeDasharray="11 8" />
    </motion.svg>
  );
}
