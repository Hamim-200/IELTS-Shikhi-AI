// Shared types for the speaking partner (server and browser).

/** The language the friend explains in. "auto" follows the learner. */
export const EXPLAIN = ["auto", "bn", "en"] as const;
export type Explain = (typeof EXPLAIN)[number];

/** One mistake: what the learner said, and a better way to say it. */
export type Fix = { said: string; better: string; why: string; whyBn: string };
export type SoundTip = { word: string; tip: string; tipBn: string };

/** One exchange with the friend. */
export type Turn = {
  /** What the learner said, mistakes included. */
  heard: string;
  /** The same idea in good, natural English. Empty when it was already good. */
  better: string;
  fixes: Fix[];
  sounds: SoundTip[];
  /** What the friend says back. This is read aloud. */
  reply: string;
};

export const CRITERIA = ["fluency", "vocabulary", "grammar", "pronunciation"] as const;
export type Criterion = (typeof CRITERIA)[number];
export const criterionLabels: Record<Criterion, string> = {
  fluency: "Fluency and coherence",
  vocabulary: "Vocabulary",
  grammar: "Grammar",
  pronunciation: "Pronunciation",
};

export type SpeakingReport = {
  /** Null when there was too little speech for a fair estimate. */
  overall: number | null;
  scores: { criterion: Criterion; band: number; why: string; whyBn: string }[];
  summary: string;
  summaryBn: string;
  good: { quote: string; why: string }[];
  fixes: Fix[];
  sounds: SoundTip[];
  next: { en: string; bn: string }[];
  transcripts: { id: string; text: string }[];
};
