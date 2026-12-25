import type { CheckHistory } from "@/lib/level-check/types";

// Visitors can take the level check before they register.
// Their answers wait in this browser for a week, and the dashboard saves the level to their new account.

const KEY = "level-check-answers";
const WEEK = 7 * 24 * 3_600_000;

export function rememberCheck(history: CheckHistory) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ history, at: Date.now() }));
  } catch {
    // Private windows can refuse this. The result is still on the screen.
  }
}

/** Gives the waiting answers once, then forgets them. */
export function takeRememberedCheck(): CheckHistory | null {
  try {
    const { history, at } = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    localStorage.removeItem(KEY);
    return history && Date.now() - at < WEEK ? history : null;
  } catch {
    return null;
  }
}
