// All wording for Word Guess (/games/word-guess).

export const wordGuessCopy = {
  title: "Word Guess",
  tagline: "Learn five words and fly to the next city. Guess each word, build it, write it and learn a synonym.",
  home: "/games/word-guess",
  back: { label: "Back to Word Guess", href: "/games/word-guess" },
  allGames: { label: "All games", href: "/games" },
  loginText: "Your words, results and XP are saved to your account, so log in to play. It's free.",
  learn: {
    title: "Learn new words",
    text: "Five words in about five minutes. You always get a clue, and the game shows you how to fix your spelling.",
    steps: [
      { board: "guess", text: "Find the word from its Bangla meaning" },
      { board: "build", text: "Put the mixed letters in order" },
      { board: "write", text: "Write it by yourself" },
      { board: "learn", text: "Get a synonym" },
    ],
  },
} as const;
