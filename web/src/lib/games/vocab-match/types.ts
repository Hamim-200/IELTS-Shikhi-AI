// Shared rules of Vocabulary Match (server and browser).

/** Words in one set. Every round matches all of them. */
export const SET_WORDS = 5;

/** The rounds of a set: what the left side is matched with. */
export const ROUNDS = ["bangla", "synonym", "sentence"] as const;
export type Round = (typeof ROUNDS)[number];

/** One try: the numbers of the two words that were joined. right is null when the game sewed the pair for the player. */
export type Try = { left: number; right: number | null };
export const MAX_TRIES = 80;

/** Checks the tries of a finished round. Null when a pair is missing, so the round isn't finished. */
export function countMisses(tries: Try[]): number | null {
  const joined = new Set(tries.filter((one) => one.right === null || one.left === one.right).map((one) => one.left));
  if (joined.size < SET_WORDS) return null;
  return tries.filter((one) => one.left !== one.right).length;
}
