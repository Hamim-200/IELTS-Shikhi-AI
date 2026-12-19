"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { ArrowUp, Plane, RotateCcw, Sparkles, Square, X } from "lucide-react";
import { CHAT_LIMITS, chatbot } from "@/content/chatbot";
import { cn } from "@/lib/utils";
import { ChatMarkdown } from "@/components/chatbot/chat-markdown";
import type { UiMessage } from "@/components/chatbot/use-chat";

type Props = {
  messages: UiMessage[];
  loading: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
  onReset: () => void;
  onClose: () => void;
};

export function ChatPanel({ messages, loading, onSend, onStop, onReset, onClose }: Props) {
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Focus the box when the panel opens.
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  // Follow the newest message while it is being written.
  const lastContent = messages.at(-1)?.content;
  useEffect(() => {
    const box = scrollRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages.length, lastContent]);

  // Grow the text box with the text, up to about 5 lines.
  useEffect(() => {
    const box = inputRef.current;
    if (!box) return;
    box.style.height = "auto";
    box.style.height = `${Math.min(box.scrollHeight, 128)}px`;
  }, [draft]);

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (loading || !draft.trim()) return;
    onSend(draft);
    setDraft("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends, Shift+Enter makes a new line.
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) submit(event);
  }

  const tooLong = draft.length > CHAT_LIMITS.maxMessageLength;
  const last = messages.at(-1);
  const waitingForFirstWord = loading && last?.role === "assistant" && !last.content;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl bg-card text-foreground shadow-lift ring-1 ring-black/5">
      {/* Header */}
      <div className="relative flex items-center gap-3 overflow-hidden bg-navy px-4 py-3.5 text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(70%_120%_at_0%_0%,rgba(49,88,200,0.55),transparent_70%)]"
        />
        <span className="relative grid size-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary to-royal shadow-lg ring-1 ring-white/20">
          <Plane className="size-5" aria-hidden="true" />
          <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-emerald-400 ring-2 ring-navy" />
        </span>
        <div className="relative min-w-0 flex-1">
          <p className="font-heading text-[15px] font-bold leading-tight">{chatbot.name}</p>
          <p className="truncate text-xs text-white/65">{chatbot.status}</p>
        </div>
        <button
          type="button"
          onClick={onReset}
          disabled={messages.length === 0}
          title={chatbot.newChatLabel}
          aria-label={chatbot.newChatLabel}
          className="relative grid size-9 place-items-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white disabled:pointer-events-none disabled:opacity-40"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onClose}
          title={chatbot.closeLabel}
          aria-label={chatbot.closeLabel}
          className="relative grid size-9 place-items-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-4 overflow-y-auto overscroll-contain bg-background px-4 py-5 text-[14.5px] leading-relaxed"
        aria-live="polite"
        aria-busy={loading}
      >
        <BotBubble>
          <ChatMarkdown text={chatbot.greeting} />
        </BotBubble>

        {messages.length === 0 && (
          <div className="space-y-2 pl-10">
            {chatbot.suggestions.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => onSend(question)}
                className="flex w-full items-center gap-2 rounded-xl border border-primary/20 bg-card px-3 py-2 text-left text-[13px] font-medium text-royal shadow-soft transition hover:-translate-y-px hover:border-primary/40 hover:bg-secondary"
              >
                <Sparkles className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                {question}
              </button>
            ))}
          </div>
        )}

        {messages.map((message) =>
          message.role === "user" ? (
            <div key={message.id} className="flex justify-end">
              <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-gradient-to-br from-primary to-royal px-3.5 py-2.5 text-white shadow-soft">
                {message.content}
              </div>
            </div>
          ) : message.content ? (
            <BotBubble key={message.id} error={message.error}>
              <ChatMarkdown text={message.content} />
            </BotBubble>
          ) : null,
        )}

        {waitingForFirstWord && (
          <BotBubble>
            <span className="flex items-center gap-1.5 py-1" role="status">
              <span className="sr-only">{chatbot.thinking}</span>
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  aria-hidden="true"
                  className="size-2 animate-bounce rounded-full bg-primary/60"
                  style={{ animationDelay: `${dot * 150}ms` }}
                />
              ))}
            </span>
          </BotBubble>
        )}
      </div>

      {/* Input */}
      <form onSubmit={submit} className="border-t border-border bg-card px-3 pb-2.5 pt-3">
        <div
          className={cn(
            "flex items-end gap-2 rounded-2xl border bg-background px-3 py-2 transition focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10",
            tooLong ? "border-destructive" : "border-border",
          )}
        >
          <label htmlFor="shikhi-chat-input" className="sr-only">
            {chatbot.inputPlaceholder}
          </label>
          <textarea
            id="shikhi-chat-input"
            ref={inputRef}
            rows={1}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder={chatbot.inputPlaceholder}
            className="max-h-32 min-h-6 flex-1 resize-none bg-transparent py-1 text-[16px] leading-6 outline-none placeholder:text-muted-foreground sm:text-[14.5px]"
          />
          {loading ? (
            <button
              type="button"
              onClick={onStop}
              aria-label={chatbot.stopLabel}
              title={chatbot.stopLabel}
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-navy text-white transition hover:bg-royal"
            >
              <Square className="size-3.5 fill-current" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!draft.trim() || tooLong}
              aria-label={chatbot.sendLabel}
              title={chatbot.sendLabel}
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-royal text-white shadow-soft transition hover:brightness-110 disabled:from-muted disabled:to-muted disabled:text-muted-foreground disabled:shadow-none"
            >
              <ArrowUp className="size-4.5" aria-hidden="true" />
            </button>
          )}
        </div>
        <p className={cn("mt-2 text-center text-[11px]", tooLong ? "text-destructive" : "text-muted-foreground")}>
          {tooLong ? chatbot.errors.tooLong : chatbot.footnote}
        </p>
      </form>
    </div>
  );
}

function BotBubble({ children, error }: { children: ReactNode; error?: boolean }) {
  return (
    <div className="flex items-start gap-2">
      <span
        aria-hidden="true"
        className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-royal text-white shadow-soft"
      >
        <Plane className="size-4" />
      </span>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl rounded-tl-md px-3.5 py-2.5 shadow-soft ring-1",
          error ? "bg-red-50 text-destructive ring-red-200" : "bg-card ring-border",
        )}
      >
        {children}
      </div>
    </div>
  );
}
