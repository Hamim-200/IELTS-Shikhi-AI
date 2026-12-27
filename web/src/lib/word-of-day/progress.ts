// The rules of the "Word of the day" button: which word comes next, and when a word comes back.
// No browser code here. The store next to this file saves the progress on the learner's device.

export type DayWord = { word: string; kind: string; meaning: string; meaningBn: string; example: string };

/** step: 1 = just learned, 3 = mastered. due: the day number of the next review. */
type Seen = { step: number; due: number };

export type WordProgress = {
  words: Record<string, Seen>;
  /** Today's word for this learner, so it stays the same all day. Empty when every word is known. */
  daily: { day: number; word: string } | null;
  /** Words skipped today. They can come back tomorrow. */
  skipped: { day: number; words: string[] };
};

export type Turn = { kind: "daily" | "new" | "review"; word: DayWord; step: number } | { kind: "finished" };

export const STEPS = 3;
/** Days until the next review, after step 1 and step 2. */
const WAIT = [0, 1, 3];
const NEVER = Number.MAX_SAFE_INTEGER;

export const emptyProgress: WordProgress = { words: {}, daily: null, skipped: { day: 0, words: [] } };

/** The learner's own calendar day as a number, so the word changes at their midnight. */
export const dayNumber = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;

/** All words, starting at the word that belongs to this day. */
function fromToday(all: DayWord[], day: number) {
  const start = day % all.length;
  return [...all.slice(start), ...all.slice(0, start)];
}

/** Chooses today's word on the first visit of the day. Everyone gets the same one, unless they already know it. */
export function startDay(progress: WordProgress, all: DayWord[], day: number): WordProgress {
  if (progress.daily?.day === day) return progress;
  const word = fromToday(all, day).find((item) => !progress.words[item.word]);
  return { ...progress, daily: { day, word: word?.word ?? "" } };
}

/** The word to show now: today's word, then words due for review, then new words. */
export function nextTurn(progress: WordProgress, all: DayWord[], day: number): Turn {
  const skipped = new Set(progress.skipped.day === day ? progress.skipped.words : []);
  const unseen = fromToday(all, day).filter((item) => !progress.words[item.word]);
  const daily = unseen.find((item) => progress.daily?.day === day && item.word === progress.daily.word);
  const due = all.filter((item) => progress.words[item.word]?.due <= day).sort((a, b) => progress.words[a.word].due - progress.words[b.word].due);

  if (daily && !skipped.has(daily.word)) return { kind: "daily", word: daily, step: 0 };
  const review = due.find((item) => !skipped.has(item.word));
  if (review) return { kind: "review", word: review, step: progress.words[review.word].step };
  const fresh = unseen.find((item) => !skipped.has(item.word));
  if (fresh) return { kind: "new", word: fresh, step: 0 };

  // Everything left was skipped today: go round again, the word skipped longest ago first.
  const again = progress.skipped.words.map((word) => [...unseen, ...due].find((item) => item.word === word)).find(Boolean);
  if (!again) return { kind: "finished" };
  const step = progress.words[again.word]?.step ?? 0;
  return { kind: step ? "review" : "new", word: again, step };
}

const save = (progress: WordProgress, word: string, step: number, day: number): WordProgress => ({
  ...progress,
  words: { ...progress.words, [word]: { step, due: step >= STEPS ? NEVER : day + WAIT[step] } },
});

/** "I understood it": the word comes back for a review tomorrow. */
export const understood = (progress: WordProgress, word: string, day: number) => save(progress, word, 1, day);

/** "I read it before": the word is mastered and doesn't come back. */
export const readBefore = (progress: WordProgress, word: string, day: number) => save(progress, word, STEPS, day);

/** "I remember it": one step up. After the last step the word is mastered. */
export const remembered = (progress: WordProgress, word: string, day: number) => save(progress, word, Math.min(STEPS, (progress.words[word]?.step ?? 0) + 1), day);

/** "Not yet": back to the first step, so it comes again tomorrow. */
export const forgot = (progress: WordProgress, word: string, day: number) => save(progress, word, 1, day);

export function skip(progress: WordProgress, word: string, day: number): WordProgress {
  const words = progress.skipped.day === day ? progress.skipped.words.filter((item) => item !== word) : [];
  return { ...progress, skipped: { day, words: [...words, word] } };
}

/** How many words the learner has learned or already knew. */
export const seenCount = (progress: WordProgress) => Object.keys(progress.words).length;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** Reads saved progress. Anything broken is left out, so a bad save never breaks the page. */
export function parseProgress(text: string | null): WordProgress {
  let raw: unknown;
  try {
    raw = JSON.parse(text ?? "");
  } catch {
    return emptyProgress;
  }
  if (!isRecord(raw)) return emptyProgress;
  const words: Record<string, Seen> = {};
  for (const [word, seen] of Object.entries(isRecord(raw.words) ? raw.words : {}))
    if (isRecord(seen) && typeof seen.step === "number" && typeof seen.due === "number") words[word] = { step: seen.step, due: seen.due };
  const { daily, skipped } = raw;
  return {
    words,
    daily: isRecord(daily) && typeof daily.day === "number" && typeof daily.word === "string" ? { day: daily.day, word: daily.word } : null,
    skipped:
      isRecord(skipped) && typeof skipped.day === "number" && Array.isArray(skipped.words)
        ? { day: skipped.day, words: skipped.words.filter((word): word is string => typeof word === "string") }
        : emptyProgress.skipped,
  };
}
