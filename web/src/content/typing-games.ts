import type { GameMode } from "@/lib/games/typing/types";

// All wording for the typing game (/games/typing-speed-test).

export type ModeInfo = { id: GameMode; title: string; short: string; steps: string[] };

export const gameModes: Record<GameMode, ModeInfo> = {
  "read-type": {
    id: "read-type",
    title: "Read & Type",
    short: "Read a passage with its key words in Bangla, then type it. Passages open one by one.",
    steps: ["Read", "Type", "See your results"],
  },
  daily: {
    id: "daily",
    title: "Daily Challenge",
    short: "A random passage to type. See how your speed improves over time.",
    steps: ["Type", "See your improvement"],
  },
  write: {
    id: "write",
    title: "Write Your Own",
    short: "Read a passage, then write your own version and get AI feedback.",
    steps: ["Read", "Write", "AI review"],
  },
};

export const modeOrder: GameMode[] = ["read-type", "daily", "write"];

/** Shown in Write Your Own when the teacher added no questions. */
export const defaultQuestions = [
  "Who or what is your writing about?",
  "Where and when does it happen?",
  "What do you like about it, and why?",
  "Can you give one example from your own life?",
  "How do you feel about it?",
];

export const gamesCopy = {
  title: "Typing Speed Test",
  tagline: "Read, type and write real English. Learn new words with their Bangla meanings.",
  back: { label: "Back to the game", href: "/games/typing-speed-test" },
  allGames: { label: "All games", href: "/games" },
  login: {
    title: "Log in to play",
    text: "Your speed, results and XP are saved to your account, so you need to log in first. It's free.",
    pending: "Your account is waiting for admin approval. You can play as soon as you're approved.",
    button: "Log in",
    register: "Create an account",
  },
  empty: "No passages yet. Your teacher's passages will appear here.",
  keyWords: "Key words",
  showBangla: "Show Bangla meaning",
  hideBangla: "Hide Bangla meaning",
  startTyping: "I've read it, start typing",
  startWriting: "I've read it, start writing",
  hint: "Show the passage as a hint",
  hintNote: "Hint: the passage hides again when you start typing.",
  noAi: "AI review isn't switched on yet. Your writing is saved, and your teacher can read it.",
  aiFailed: "The AI couldn't review this right now. Your writing is saved. Try again in a minute.",
  aiNote: "AI feedback can make mistakes. Practice scores are not IELTS band scores.",
  pasteBlocked: "Pasting is off here. Type it yourself, that's how you learn.",
};
