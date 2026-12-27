"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BookA } from "lucide-react";
import { HIDDEN_ON } from "@/components/chatbot/chat-widget";
import { useFloatingPanel } from "@/components/layout/use-floating-panel";
import { WordCard } from "@/components/word-of-day/word-card";
import { cn } from "@/lib/utils";
import { today, type DailyWord } from "@/lib/word-of-day/day";

// The word of the day: one new word each day, the same for everyone.
// It opens by itself each time someone opens the site. A click on the card closes it, and the button in the bottom-left corner opens it again.
// It lives once in app/layout.tsx.

// Also hidden during a mock test, like in a real exam, and where the admin edits the words.
const WORD_HIDDEN_ON = [...HIDDEN_ON, "/dashboard/mock-tests/take", "/dashboard/word-of-day"];

// Hidden in a game or a lesson, because it would cover the answers.
const PLAYING = /^\/(games\/[^/]+|dashboard\/lessons)\/./;

const OPEN_AFTER_MS = 300;

// The word that opened by itself already. It is forgotten when the site is opened again, but not when only the page changes.
let openedDay: string | null = null;

export function WordWidget() {
  // Suspense lets pages with a changing URL part (like /dashboard/[...slug]) still build ahead of time.
  return (
    <Suspense fallback={null}>
      <FloatingWord />
    </Suspense>
  );
}

/** Today's word. Asks again when the learner comes back to a page that was open overnight. */
function useDailyWord() {
  const [word, setWord] = useState<DailyWord | null>(null);
  const day = word?.day;
  useEffect(() => {
    let active = true;
    const load = async () => {
      if (document.hidden || day === today()) return;
      try {
        const response = await fetch("/api/word-of-day");
        if (!response.ok) return;
        const data: { word: DailyWord | null } = await response.json();
        if (active) setWord(data.word);
      } catch {
        // No internet: the button stays away until the next visit.
      }
    };
    void load();
    document.addEventListener("visibilitychange", load);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", load);
    };
  }, [day]);
  return word;
}

function FloatingWord() {
  const pathname = usePathname();
  const still = useReducedMotion();
  const word = useDailyWord();
  const { open, otherOpen, setOpen } = useFloatingPanel("word");
  const hidden = PLAYING.test(pathname) || WORD_HIDDEN_ON.some((page) => pathname === page || pathname.startsWith(`${page}/`));
  const day = word?.day;

  // Open by itself, once for each time the site is opened.
  useEffect(() => {
    if (!day || hidden || otherOpen || openedDay === day) return;
    const timer = setTimeout(() => {
      openedDay = day;
      setOpen(true);
    }, OPEN_AFTER_MS);
    return () => clearTimeout(timer);
  }, [day, hidden, otherOpen, setOpen]);

  // Escape closes the card.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  if (!word || hidden) return null;

  // On a computer the dashboard's sidebar is on the left, so both move next to it.
  const left = pathname.startsWith("/dashboard") ? "left-4 lg:left-[17.5rem]" : "left-4 sm:left-5";

  return (
    <div className="font-sans">
      <AnimatePresence>
        {open && (
          <motion.div
            key="word"
            initial={still ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            animate={still ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            style={{ transformOrigin: "bottom left" }}
            className={cn("fixed bottom-20 z-30 w-[min(21rem,calc(100vw-2rem))]", left)}
          >
            <WordCard word={word} onClose={() => setOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className={cn(
          "fixed bottom-5 z-30 inline-flex h-12 items-center gap-2 rounded-full bg-highlight pl-4 pr-5 text-sm font-bold text-highlight-foreground shadow-lift ring-4 ring-white/70 transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-soft-blue active:scale-95",
          left,
        )}
      >
        <BookA className="size-5" aria-hidden="true" />
        Word of the day
      </button>
    </div>
  );
}
