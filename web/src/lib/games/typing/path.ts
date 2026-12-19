import type { GameMode, TypingExercise } from "@/lib/games/typing/types";

// The student path: exercises open one by one. The next one opens when the one before
// is finished with enough accuracy (see UNLOCK_ACCURACY).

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

/** Exercises the student may use in the other modes: everything finished plus the current one. */
export function unlockedExercises<T extends Pick<TypingExercise, "id">>(exercises: T[], finished: string[]) {
  return buildPath(exercises, finished)
    .filter((item) => item.state !== "locked")
    .map((item) => item.exercise);
}

/** The page for a game mode, for example /dashboard/games/typing/vocab?exercise=my-hometown */
export function modeHref(mode: GameMode, slug?: string) {
  return `/dashboard/games/typing/${mode}${slug ? `?exercise=${encodeURIComponent(slug)}` : ""}`;
}
