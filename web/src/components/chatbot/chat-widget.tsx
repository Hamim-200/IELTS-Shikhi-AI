"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MessageCircle, X } from "lucide-react";
import { chatbot } from "@/content/chatbot";
import { useFloatingPanel } from "@/components/layout/use-floating-panel";
import { ChatPanel } from "@/components/chatbot/chat-panel";
import { useChat } from "@/components/chatbot/use-chat";

// The floating AI helper: a round button in the bottom-right corner of every page,
// a small reminder bubble once per visit, and the chat panel.
// It lives once in app/layout.tsx, so the chat stays open while you change pages.

// Pages where the helper would get in the way of a form, a test or a spoken conversation.
export const HIDDEN_ON = ["/login", "/register", "/forgot-password", "/reset-password", "/complete-profile", "/level-check", "/dashboard/speaking"];
const REMINDER_SEEN_KEY = "shikhi-chat-reminder-seen";

export function ChatWidget() {
  // Suspense lets pages with a changing URL part (like /dashboard/[...slug]) still build ahead of time.
  return (
    <Suspense fallback={null}>
      <FloatingChat />
    </Suspense>
  );
}

function FloatingChat() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const chat = useChat();
  const { open, otherOpen, setOpen } = useFloatingPanel("chat");
  const [showReminder, setShowReminder] = useState(false);
  const [reminderLine, setReminderLine] = useState(0);

  const hidden = HIDDEN_ON.some((page) => pathname === page || pathname.startsWith(`${page}/`));

  // During a lesson the button stays, but the reminder would cover "Continue".
  const inLesson = pathname.startsWith("/dashboard/lessons/") || ["/games/word-guess/learn", "/games/vocabulary-match/play", "/games/sentence-builder/play"].includes(pathname);

  // Show the reminder once per browser tab, a few seconds after the first page opens.
  useEffect(() => {
    if (hidden || inLesson) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem(REMINDER_SEEN_KEY) === "1";
    } catch {}
    if (seen) return;

    const { delaySeconds, hideAfterSeconds, lines } = chatbot.reminder;
    const showTimer = setTimeout(() => {
      setReminderLine(Math.floor(Math.random() * lines.length));
      setShowReminder(true);
      try {
        sessionStorage.setItem(REMINDER_SEEN_KEY, "1");
      } catch {}
    }, delaySeconds * 1000);
    const hideTimer = setTimeout(() => setShowReminder(false), (delaySeconds + hideAfterSeconds) * 1000);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
      setShowReminder(false);
    };
  }, [hidden, inLesson]);

  // Escape closes the panel.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  if (hidden) return null;

  function openChat() {
    chat.restore();
    setShowReminder(false);
    setOpen(true);
  }

  const pop = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 16, scale: 0.96 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 16, scale: 0.96 },
      };

  return (
    <div className="font-sans">
      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            role="dialog"
            aria-label={chatbot.name}
            {...pop}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            style={{ transformOrigin: "bottom right" }}
            className="fixed inset-x-2 bottom-[5.25rem] top-[4.5rem] z-[60] sm:inset-x-auto sm:right-5 sm:top-auto sm:h-[min(640px,calc(100dvh-8rem))] sm:w-[390px]"
          >
            <ChatPanel
              messages={chat.messages}
              loading={chat.loading}
              onSend={(text) => chat.send(text, chat.messages)}
              onStop={chat.stop}
              onReset={chat.reset}
              onClose={() => setOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showReminder && !open && !otherOpen && (
          <motion.div
            key="reminder"
            {...pop}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            style={{ transformOrigin: "bottom right" }}
            className="fixed bottom-[5.5rem] right-4 z-[60] w-[min(17rem,calc(100vw-2rem))] sm:right-5"
          >
            <div className="relative rounded-2xl bg-card p-4 pr-9 text-foreground shadow-lift ring-1 ring-black/5">
              <button
                type="button"
                onClick={openChat}
                className="text-left after:absolute after:inset-0 after:rounded-2xl"
              >
                <span className="block font-heading text-sm font-bold">👋 {chatbot.reminder.title}</span>
                <span className="mt-1 block text-[13px] leading-snug text-muted-foreground">
                  {chatbot.reminder.lines[reminderLine]}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowReminder(false)}
                aria-label={chatbot.reminder.dismissLabel}
                className="absolute right-2 top-2 z-10 grid size-7 place-items-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
              {/* Little tail pointing at the button */}
              <span
                aria-hidden="true"
                className="absolute -bottom-1.5 right-6 size-3 rotate-45 bg-card ring-1 ring-black/5 [clip-path:polygon(100%_0,100%_100%,0_100%)]"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openChat())}
        aria-label={open ? chatbot.closeLabel : chatbot.openLabel}
        aria-expanded={open}
        title={open ? chatbot.closeLabel : chatbot.openLabel}
        className="group fixed bottom-4 right-4 z-[60] grid size-14 place-items-center rounded-full bg-gradient-to-br from-primary to-royal text-white shadow-lift ring-4 ring-white/70 transition hover:scale-105 hover:brightness-110 focus-visible:outline-none focus-visible:ring-soft-blue active:scale-95 sm:right-5 sm:bottom-5"
      >
        {showReminder && !open && (
          <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-primary/40 motion-reduce:hidden" />
        )}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={open ? "close" : "open"}
            initial={reduceMotion ? false : { rotate: -90, opacity: 0, scale: 0.6 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={reduceMotion ? undefined : { rotate: 90, opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.18 }}
            className="relative"
          >
            {open ? <X className="size-6" aria-hidden="true" /> : <MessageCircle className="size-6" aria-hidden="true" />}
          </motion.span>
        </AnimatePresence>
        {!open && chat.messages.length === 0 && (
          <span aria-hidden="true" className="absolute right-0.5 top-0.5 size-3.5 rounded-full bg-highlight ring-2 ring-white" />
        )}
      </button>
    </div>
  );
}
