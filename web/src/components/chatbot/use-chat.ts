"use client";

import { useCallback, useRef, useState } from "react";
import { CHAT_LIMITS, chatbot } from "@/content/chatbot";
import type { ChatMessage } from "@/lib/ai/types";

export type UiMessage = ChatMessage & { id: string; error?: boolean };

// The chat is kept for this browser tab only (sessionStorage),
// so it survives moving between pages but not closing the tab.
const STORAGE_KEY = "shikhi-chat";

function save(messages: UiMessage[]) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.filter((m) => !m.error).slice(-30)));
  } catch {
    // Private mode or full storage: the chat still works, it just isn't kept.
  }
}

function load(): UiMessage[] {
  try {
    const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

const newId = () => Math.random().toString(36).slice(2);

export function useChat() {
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const loaded = useRef(false);
  const controller = useRef<AbortController | null>(null);

  /** Call once when the panel first opens (not during render, so the server and browser match). */
  const restore = useCallback(() => {
    if (loaded.current) return;
    loaded.current = true;
    setMessages(load());
  }, []);

  const update = useCallback((change: (prev: UiMessage[]) => UiMessage[]) => {
    setMessages((prev) => {
      const next = change(prev);
      save(next);
      return next;
    });
  }, []);

  const stop = useCallback(() => controller.current?.abort(), []);

  const send = useCallback(
    async (text: string, history: UiMessage[]) => {
      const content = text.trim().slice(0, CHAT_LIMITS.maxMessageLength);
      if (!content || controller.current) return;

      const userMessage: UiMessage = { id: newId(), role: "user", content };
      const replyId = newId();
      const conversation = [...history.filter((m) => !m.error), userMessage];

      update(() => [...conversation, { id: replyId, role: "assistant", content: "" }]);
      setLoading(true);
      const abort = new AbortController();
      controller.current = abort;

      const setReply = (reply: string, error = false) =>
        update((prev) => prev.map((m) => (m.id === replyId ? { ...m, content: reply, error } : m)));

      let reply = "";
      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: conversation
              .slice(-CHAT_LIMITS.maxHistory)
              .map(({ role, content }) => ({ role, content })),
          }),
          signal: abort.signal,
        });

        if (!response.ok || !response.body) {
          const data = await response.json().catch(() => null);
          setReply(data?.error ?? chatbot.errors.generic, true);
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          reply += decoder.decode(value, { stream: true });
          setReply(reply);
        }
        if (!reply.trim()) setReply(chatbot.errors.generic, true);
      } catch (error) {
        if ((error as Error).name === "AbortError") {
          // Stopped by the learner: keep what arrived, or drop the empty bubble.
          if (reply.trim()) setReply(reply);
          else update((prev) => prev.filter((m) => m.id !== replyId));
        } else {
          setReply(navigator.onLine ? chatbot.errors.generic : chatbot.errors.offline, true);
        }
      } finally {
        controller.current = null;
        setLoading(false);
      }
    },
    [update],
  );

  const reset = useCallback(() => {
    controller.current?.abort();
    update(() => []);
  }, [update]);

  return { messages, loading, send, stop, reset, restore };
}
