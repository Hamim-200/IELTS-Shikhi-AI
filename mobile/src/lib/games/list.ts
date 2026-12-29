import type { Href } from "expo-router";

// The four games, with the wording of the website (web/src/content/games.ts).

export type GameId = "typing" | "word-guess" | "vocab-match" | "sentence-builder";
export type Game = { id: GameId; path: Href; title: string; subtitle: string; benefit: string; /** Card colours. */ colors: [string, string, string]; accent: string; art: string };

export const GAMES: Game[] = [
  { id: "typing", path: "/typing", title: "Typing Speed Test", subtitle: "Read, type and write real English paragraphs.", benefit: "Faster, cleaner typing for timed Writing and the computer-delivered IELTS.", colors: ["#fafafa", "#fffbeb", "#fde68a"], accent: "#d63a25", art: "rgba(245,158,11,0.3)" },
  { id: "word-guess", path: "/word-guess", title: "Word Guess", subtitle: "Guess a word, build it, write it and learn a synonym.", benefit: "Spelling and word recall. Misspelled answers lose marks in Listening and Reading.", colors: ["#fafafa", "#e0e7ff", "#a5b4fc"], accent: "#4338ca", art: "rgba(99,102,241,0.25)" },
  { id: "vocab-match", path: "/vocabulary-match", title: "Vocabulary Match", subtitle: "Pull a thread from each word to its partner.", benefit: "Spotting paraphrases and synonyms, which Reading and Listening test all the time.", colors: ["#fafafa", "#ecfdf5", "#99f6e4"], accent: "#0f766e", art: "rgba(13,148,136,0.2)" },
  { id: "sentence-builder", path: "/sentence-builder", title: "Sentence Builder", subtitle: "Stack word bricks in order and build a town.", benefit: "Grammar and sentence structure for Writing and Speaking.", colors: ["#fafafa", "#fff1f2", "#fbcfe8"], accent: "#be123c", art: "rgba(244,63,94,0.25)" },
];
