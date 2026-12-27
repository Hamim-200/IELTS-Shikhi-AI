"use client";

import { useSyncExternalStore } from "react";

// The AI helper and the word of the day: only one can be open at a time.

type Panel = "chat" | "word";

const listeners = new Set<() => void>();
let openPanel: Panel | null = null;

function setPanel(next: Panel | null) {
  openPanel = next;
  listeners.forEach((listener) => listener());
}

const toggle = (panel: Panel) => (open: boolean) => {
  if (open) setPanel(panel);
  else if (openPanel === panel) setPanel(null);
};
// Made once, so the functions stay the same between renders.
const setOpen = { chat: toggle("chat"), word: toggle("word") };

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function useFloatingPanel(panel: Panel) {
  const now = useSyncExternalStore(subscribe, () => openPanel, () => null);
  return {
    open: now === panel,
    otherOpen: now !== null && now !== panel,
    setOpen: setOpen[panel],
  };
}
