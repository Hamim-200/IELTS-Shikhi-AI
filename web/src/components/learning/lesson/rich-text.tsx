"use client";

import { Fragment } from "react";
import { motion, useReducedMotion } from "motion/react";
import { say } from "@/components/learning/lesson/sound";
import { toPieces, type Block } from "@/lib/learning/rich-text";
import { cn } from "@/lib/utils";

const ENGLISH = /^[A-Za-z][A-Za-z0-9 ,.'’?!-]*$/;

/** One line of lesson text. With `speak`, English words in bold can be tapped to hear them. */
export function Line({ text, speak }: { text: string; speak?: boolean }) {
  const pieces = toPieces(text);
  return pieces.map((piece, index) => {
    if (!piece.bold) return piece.italic ? <em key={index}>{piece.text}</em> : <Fragment key={index}>{piece.text}</Fragment>;
    // Part of a word, for example the a in c**a**ke, is only highlighted.
    const inside = /[A-Za-z]$/.test(pieces[index - 1]?.text ?? "") || /^[A-Za-z]/.test(pieces[index + 1]?.text ?? "");
    const word = piece.text.trim();
    if (!speak || inside || word.length < 2 || !ENGLISH.test(word)) return <strong key={index} className="font-bold text-highlight">{piece.text}</strong>;
    return (
      <button
        key={index}
        type="button"
        lang="en"
        title="Tap to hear it"
        onClick={() => say(word)}
        className="rounded font-bold text-highlight underline decoration-highlight/50 decoration-dotted underline-offset-4 outline-none transition-colors hover:bg-highlight/15 focus-visible:ring-2 focus-visible:ring-highlight active:bg-highlight/25"
      >
        {piece.text}
      </button>
    );
  });
}

/** Paragraphs and lists that arrive one after another. */
export function Blocks({ blocks, speak }: { blocks: Block[]; speak?: boolean }) {
  let order = 0;
  return blocks.map((block, b) => {
    if (block.type === "p") {
      return (
        <Arrive key={b} order={order++}>
          <p>{block.items.map((item, i) => <Fragment key={i}>{i > 0 && <br />}<Line text={item} speak={speak} /></Fragment>)}</p>
        </Arrive>
      );
    }
    const List = block.type;
    return (
      <List key={b} className="space-y-2.5">
        {block.items.map((item, i) => (
          <Arrive key={i} order={order++} as="li" className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3">
            <span aria-hidden="true" className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-soft-blue/20 text-xs font-bold text-soft-blue", block.type === "ul" && "mt-2.5 size-2 bg-soft-blue")}>
              {block.type === "ol" && i + 1}
            </span>
            <span className="min-w-0"><Line text={item} speak={speak} /></span>
          </Arrive>
        ))}
      </List>
    );
  });
}

export function Arrive({ order = 0, as = "div", className, children }: { order?: number; as?: "div" | "li"; className?: string; children: React.ReactNode }) {
  const still = useReducedMotion();
  const Tag = as === "li" ? motion.li : motion.div;
  return (
    <Tag className={className} initial={still ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(order, 9) * 0.09, type: "spring", stiffness: 260, damping: 24 }}>
      {children}
    </Tag>
  );
}
