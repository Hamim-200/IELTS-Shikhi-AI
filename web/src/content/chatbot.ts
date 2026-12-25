// All wording for the floating AI helper (the chat bubble on every page).
// Change the name, the greeting, the reminder and the quick questions here.

export const chatbot = {
  name: "IELTS Buddy",
  /** Small line under the name in the chat header. */
  status: "AI helper · Bangla or English",

  /** Floating button label for screen readers and the tooltip. */
  openLabel: "Open the AI helper",
  closeLabel: "Close the AI helper",
  newChatLabel: "Start a new chat",

  /** The small speech bubble that pops up next to the button once per visit. */
  reminder: {
    /** Seconds after the page opens. */
    delaySeconds: 6,
    /** Hide it again after this many seconds if nobody clicks it. */
    hideAfterSeconds: 14,
    title: "Need a helping hand?",
    lines: [
      "Ask me any grammar or IELTS question.",
      "Stuck on a sentence? I can check it for you.",
      "Not sure which plan fits you? Ask me.",
    ],
    dismissLabel: "Hide this message",
  },

  greeting:
    "Hi! I'm **IELTS Buddy**, your English and IELTS helper. Ask me about grammar, vocabulary, IELTS tips, or anything on IELTS Shikhi AI. You can write in **Bangla or English**.",

  /** Quick questions shown under the greeting. One tap sends it. */
  suggestions: [
    "Check my sentence: She don't like coffee.",
    "Explain present perfect in Bangla",
    "How is IELTS Writing Task 2 marked?",
    "Which plan should I choose?",
  ],

  inputPlaceholder: "Ask about IELTS, grammar or English…",
  sendLabel: "Send",
  stopLabel: "Stop",
  thinking: "Thinking…",
  footnote: "AI can make mistakes. It is not an official IELTS score.",

  errors: {
    generic: "Sorry, something went wrong. Please try again.",
    busy: "You've sent a lot of messages. Please wait a few minutes and try again.",
    offline: "I couldn't reach the server. Check your internet and try again.",
    aiBusy: "The AI helper is very busy right now. Please try again in a minute.",
    notConfigured: "The AI helper isn't switched on yet. Please try again later.",
    tooLong: "That message is too long. Please keep it under 2,000 characters.",
  },
};

/** Limits shared by the browser and the server. */
export const CHAT_LIMITS = {
  /** Messages a day from all visitors without an account together. This protects your AI budget. */
  visitorsPerDay: 1500,
  /** Characters in one message. */
  maxMessageLength: 2000,
  /** Messages sent to the AI each time (older ones are dropped). */
  maxHistory: 12,
  /** Messages one visitor can send in the time window below. */
  rateLimit: 20,
  rateWindowMinutes: 10,
};
