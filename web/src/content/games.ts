// All wording for the Games page (/games) and each game's own page (/games/<slug>).
// To add a game: add one entry to `games` below, then add its picture in
// components/games/game-art.tsx and its colours in components/games/game-card.tsx.

/** One id per game. It also picks the card colours and the background picture. */
export type GameId = "typing" | "word-guess" | "vocab-match" | "sentence-builder";

export type Game = {
  id: GameId;
  /** Part of the web address: /games/<slug> */
  slug: string;
  title: string;
  /** What you do in the game, in one short line. */
  subtitle: string;
  /** How the game helps with English and IELTS, in one short line. */
  benefit: string;
  /** Shown on the game's own page until the game is built. */
  soonMessage: string;
  /** Set when the game is live: where logged-in students play it (inside the dashboard). */
  playHref?: string;
};

export const gamesPage = {
  eyebrow: "Games",
  title: "Learn English by playing",
  description: "Short games that train the small skills IELTS checks: spelling, vocabulary, grammar and speed.",
  note: "We are building the games one at a time. Each card opens its own page, and the game appears there when it is ready.",
  soonLabel: "Opens soon",
  liveLabel: "Play now",
  benefitLabel: "Helps with",
  back: { label: "Back to games", href: "/games" },
};

export const games: Game[] = [
  {
    id: "typing",
    slug: "typing-speed-test",
    title: "Typing Speed Test",
    subtitle: "Read, type and write real English paragraphs.",
    benefit: "Faster, cleaner typing for timed Writing and the computer-delivered IELTS.",
    soonMessage:
      "Soon you can type English sentences here and see your speed and accuracy. For now, you can look at the other games.",
    playHref: "/dashboard/games",
  },
  {
    id: "word-guess",
    slug: "word-guess",
    title: "Word Guess",
    subtitle: "Find the hidden word of the day in six tries.",
    benefit: "Spelling and word recall. Misspelled answers lose marks in Listening and Reading.",
    soonMessage:
      "Soon you can guess a new English word here every day. For now, you can look at the other games.",
  },
  {
    id: "vocab-match",
    slug: "vocabulary-match",
    title: "Vocabulary Match",
    subtitle: "Match words to their meanings, synonyms or Bangla.",
    benefit: "Spotting paraphrases and synonyms, which Reading and Listening test all the time.",
    soonMessage:
      "Soon you can match English words with their meanings, synonyms and Bangla here. For now, you can look at the other games.",
  },
  {
    id: "sentence-builder",
    slug: "sentence-builder",
    title: "Sentence Builder",
    subtitle: "Put mixed-up words in the right order.",
    benefit: "Grammar and sentence structure for Writing and Speaking.",
    soonMessage:
      "Soon you can build English sentences from mixed-up words here. For now, you can look at the other games.",
  },
];

/** The page for a live game when the visitor isn't logged in (or not approved yet). */
export const typingIntro = {
  eyebrow: "Typing game",
  title: "Read, type, learn and write",
  description:
    "Type real English paragraphs, learn the words in English and Bangla, then write your own version and get AI feedback.",
  points: [
    "7 modes: Read & Type, Daily Challenge, Vocabulary, Speed, Sentence Completion, Write Your Own, Mixed",
    "See your speed, accuracy and the exact words you mistyped",
    "Earn XP, badges and streaks. Careful typing earns more than fast typing",
    "New exercises from our teachers, opened one by one",
  ],
  loggedOut: "Log in or create a free account to play. Your progress is saved to your dashboard.",
  pending: "Your account is waiting for admin approval. The game opens as soon as you're approved.",
  login: "Log in to play",
  register: "Create an account",
  dashboard: "Go to dashboard",
};

/** Finds a game by the slug in the web address. */
export function getGame(slug: string) {
  return games.find((game) => game.slug === slug);
}
