"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Square } from "lucide-react";
import { ChatMarkdown } from "@/components/chatbot/chat-markdown";
import { useChat } from "@/components/chatbot/use-chat";
import { button, buttonOutline, inputBox } from "@/components/learning/ui";
import { CHAT_LIMITS, chatbot } from "@/content/chatbot";
import { cn } from "@/lib/utils";

const starters = [
  "Explain the difference between past simple and present perfect in Bangla",
  "Ask me three Speaking Part 1 questions, one at a time",
  "Give me an IELTS Writing Task 2 question and help me plan it",
  "Which articles are wrong here: I am student of the Dhaka University",
];

/** The AI helper on a full page. It shares its chat with the floating button. */
export function AiTutor() {
  const { messages, loading, send, stop, reset, restore } = useChat();
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    restore();
  }, [restore]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);

  function submit(value: string) {
    if (!value.trim() || loading) return;
    void send(value, messages);
    setText("");
  }

  return (
    <div className="flex h-[calc(100dvh-14rem)] min-h-96 flex-col rounded-2xl border border-border bg-card shadow-soft">
      <div aria-live="polite" className="flex-1 space-y-4 overflow-y-auto p-5">
        {messages.length === 0 && (
          <div>
            <p className="text-muted-foreground">Ask anything about English or IELTS, in Bangla or English. You could start with:</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {starters.map((item) => (
                <li key={item}><button type="button" onClick={() => submit(item)} className="h-full w-full rounded-xl border border-border p-3 text-left text-sm hover:border-primary/40">{item}</button></li>
              ))}
            </ul>
          </div>
        )}
        {messages.map((message) => (
          <div key={message.id} className={cn("max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed", message.role === "user" ? "ml-auto bg-primary text-primary-foreground" : message.error ? "bg-destructive/10 text-destructive" : "bg-muted text-foreground")}>
            {message.content ? message.role === "user" ? <p className="whitespace-pre-wrap">{message.content}</p> : <ChatMarkdown text={message.content} /> : chatbot.thinking}
          </div>
        ))}
        <div ref={end} />
      </div>
      <form className="border-t border-border p-4" onSubmit={(event) => { event.preventDefault(); submit(text); }}>
        <div className="flex items-end gap-2">
          <textarea
            aria-label="Your question"
            rows={2}
            maxLength={CHAT_LIMITS.maxMessageLength}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); submit(text); } }}
            placeholder={chatbot.inputPlaceholder}
            className={cn(inputBox, "resize-none")}
          />
          {loading ? (
            <button type="button" onClick={stop} className={buttonOutline} aria-label={chatbot.stopLabel}><Square className="size-4" /></button>
          ) : (
            <button type="submit" disabled={!text.trim()} className={button} aria-label={chatbot.sendLabel}><Send className="size-4" /></button>
          )}
        </div>
        <div className="mt-2 flex justify-between gap-3 text-xs text-muted-foreground">
          <span>{chatbot.footnote} Needs an internet connection.</span>
          {messages.length > 0 && <button type="button" onClick={reset} className="font-semibold text-primary">{chatbot.newChatLabel}</button>}
        </div>
      </form>
    </div>
  );
}
