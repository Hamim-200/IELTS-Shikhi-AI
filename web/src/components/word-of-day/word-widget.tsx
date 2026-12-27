"use client";

import { Suspense, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BookA, X } from "lucide-react";
import { HIDDEN_ON } from "@/components/chatbot/chat-widget";
import { useFloatingPanel } from "@/components/layout/use-floating-panel";
import { cn } from "@/lib/utils";
import { dayNumber } from "@/lib/word-of-day/progress";
import { useWordProgress } from "@/lib/word-of-day/store";

// The floating "Word of the day" button, next to the AI helper on every page.
// It lives once in app/layout.tsx. The card and its words load on the first click, so pages stay fast.

const WordCard = dynamic(() => import("@/components/word-of-day/word-card").then((file) => file.WordCard), { ssr: false });

// Also hidden during a mock test, like in a real exam.
const WORD_HIDDEN_ON = [...HIDDEN_ON, "/dashboard/mock-tests/take"];

// In a game or a lesson on a phone, the button would cover the answers, so it waits until the learner is out.
const PLAYING = /^\/(games\/[^/]+|dashboard\/lessons)\/./;

export function WordWidget() {
  // Suspense lets pages with a changing URL part (like /dashboard/[...slug]) still build ahead of time.
  return (
    <Suspense fallback={null}>
      <FloatingWord />
    </Suspense>
  );
}

function FloatingWord() {
  const pathname = usePathname();
  const still = useReducedMotion();
  const progress = useWordProgress();
  const button = useRef<HTMLButtonElement>(null);
  const { open, setOpen } = useFloatingPanel("word");
  const hidden = WORD_HIDDEN_ON.some((page) => pathname === page || pathname.startsWith(`${page}/`));

  const close = () => {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  };

  // Escape closes the card.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  if (hidden) return null;

  const label = open ? "Close the word of the day" : "Word of the day";
  // The dot says that today's word is still waiting.
  const waiting = progress !== null && progress.daily?.day !== dayNumber(new Date());

  return (
    <div className="font-sans">
      <AnimatePresence>
        {open && (
          <motion.div
            key="word"
            initial={still ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            animate={still ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={still ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            style={{ transformOrigin: "bottom right" }}
            className="fixed inset-x-2 bottom-[5.25rem] z-[60] sm:inset-x-auto sm:right-5 sm:w-[380px]"
          >
            <WordCard onClose={close} />
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={button}
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={waiting && !open ? "Word of the day, new word" : label}
        aria-expanded={open}
        title={label}
        className={cn(
          "fixed bottom-5 right-[5.25rem] z-[60] grid size-12 place-items-center rounded-full bg-highlight text-highlight-foreground shadow-lift ring-4 ring-white/70 transition hover:scale-105 hover:brightness-105 focus-visible:outline-none focus-visible:ring-soft-blue active:scale-95 sm:bottom-6 sm:right-[5.5rem]",
          PLAYING.test(pathname) && "max-sm:hidden",
        )}
      >
        {open ? <X className="size-5" aria-hidden="true" /> : <BookA className="size-5.5" aria-hidden="true" />}
        {waiting && !open && <span aria-hidden="true" className="absolute right-0 top-0 size-3.5 rounded-full bg-primary ring-2 ring-white" />}
      </button>
    </div>
  );
}
