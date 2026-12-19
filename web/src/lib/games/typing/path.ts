import type { TypingExercise } from "@/lib/games/typing/types";

// Read & Type opens passages one by one: finish one and the next opens.

export type PathState = "done" | "open" | "locked";

export function buildPath<T extends Pick<TypingExercise, "id">>(exercises: T[], finished: string[]) {
  const done = new Set(finished);
  return exercises.map((exercise, index) => {
    const state: PathState = done.has(exercise.id)
      ? "done"
      : index === 0 || done.has(exercises[index - 1].id)
        ? "open"
        : "locked";
    return { exercise, state };
  });
}

/** The passage the student should type next (the first one not finished), or the last one. */
export function currentPassage<T extends Pick<TypingExercise, "id">>(exercises: T[], finished: string[]) {
  return buildPath(exercises, finished).find((item) => item.state === "open")?.exercise ?? exercises.at(-1);
}

export const GAME_HOME = "/games/typing-speed-test";

/** Web address of a game mode, for example /games/typing-speed-test/read-type?p=my-hometown */
export function modeHref(mode: "read-type" | "daily" | "write", slug?: string) {
  return `${GAME_HOME}/${mode}${slug ? `?p=${encodeURIComponent(slug)}` : ""}`;
}
