"use client";

import { useSyncExternalStore } from "react";
import { emptyProgress, parseProgress, type WordProgress } from "@/lib/word-of-day/progress";

// Keeps the word progress in this browser, so it works for visitors without an account too.

const KEY = "shikhi-word-of-day";
const listeners = new Set<() => void>();
let current: WordProgress | null = null;

function read() {
  if (!current) {
    try {
      current = parseProgress(localStorage.getItem(KEY));
    } catch {
      current = emptyProgress;
    }
  }
  return current;
}

function changed() {
  listeners.forEach((listener) => listener());
}

export function updateProgress(change: (old: WordProgress) => WordProgress) {
  const next = change(read());
  if (next === current) return;
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage is full or switched off. The words still work until the page is closed.
  }
  changed();
}

// Another tab saved progress: read it again.
function onStorage(event: StorageEvent) {
  if (event.key !== KEY && event.key !== null) return;
  current = null;
  changed();
}

function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
}

/** The learner's progress. Null on the server and while the page is still loading. */
export const useWordProgress = () => useSyncExternalStore(subscribe, read, () => null);
