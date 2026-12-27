// All wording for Vocabulary Match (/games/vocabulary-match).

export const vocabMatchCopy = {
  title: "Vocabulary Match",
  tagline: "Pull a thread from each word to its partner. Five words make one patch, and the patches make your own quilt.",
  home: "/games/vocabulary-match",
  back: { label: "Back to your quilt", href: "/games/vocabulary-match" },
  allGames: { label: "All games", href: "/games" },
  loginText: "Your quilt, words and XP are saved to your account, so log in to play. It's free.",
  playText: "Five words in three short rounds: Bangla, synonyms and sentences.",
} as const;

export const roundCopy = {
  bangla: { name: "Bangla", task: "Join each word to its Bangla meaning", done: "Next: synonyms" },
  synonym: { name: "Synonyms", task: "Join each word to a word that means almost the same", done: "Next: sentences" },
  sentence: { name: "Sentences", task: "Join each word to the sentence where it fits", done: "See your patch" },
} as const;
