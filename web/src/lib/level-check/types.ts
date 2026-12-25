// Shared types and texts for the level check (server and browser).

/** "Pre-A1" is below the first level: a complete beginner. */
export const LEVELS = ["Pre-A1", "A1", "A2", "B1", "B2", "C1"] as const;
export type Level = (typeof LEVELS)[number];

export type CheckSkillName = "grammar" | "vocabulary" | "reading" | "listening";
export const skillLabels: Record<CheckSkillName, string> = { grammar: "Grammar", vocabulary: "Vocabulary", reading: "Reading", listening: "Listening" };

/** One question as the browser gets it, without the answer. */
export type CheckQuestion = { id: string; skill: CheckSkillName; ask: string; text?: string; audio?: string; options: string[] };

/** The answers of one round: question id to the chosen text. */
export type Picks = Record<string, string>;
export const DONT_KNOW = "";
export const NO_SOUND = "no-sound"; // the learner can't listen now, so the question isn't counted

/** Everything needed to work out the result again. */
export type CheckHistory = { set: "a" | "b"; rounds: Picks[] };

export type Mistake = { id: string; skill: CheckSkillName; ask: string; text?: string; yours: string; answer: string; why: string };
export type CheckResult = { level: Level; correct: number; total: number; skills: { skill: CheckSkillName; correct: number; total: number }[]; mistakes: Mistake[] };

type LevelInfo = {
  name: string;
  /** What people at this level can do. */
  can: string;
  bn: string;
  /** The IELTS bands this level is usually compared with. */
  ielts: string;
  /** Where to start. "lesson" is an id in content/learning. */
  start: { lesson: string; label: string; title: string; href: string };
};

// IELTS compares its scores with B1 to C2 only (ielts.org, "IELTS and the CEFR").
export const levelInfo: Record<Level, LevelInfo> = {
  "Pre-A1": {
    name: "Complete beginner",
    can: "You're at the very start. A few weeks with letters, sounds and first words will change that quickly.",
    bn: "তুমি একদম শুরুতে আছ। অক্ষর, উচ্চারণ আর প্রথম শব্দগুলো দিয়ে শুরু করো।",
    ielts: "Below the IELTS range",
    start: { lesson: "basic-01", label: "Stage 01", title: "Alphabet & pronunciation", href: "/outline#basic-stage-01" },
  },
  A1: {
    name: "Beginner",
    can: "You can use simple sentences about yourself and understand short, slow English.",
    bn: "তুমি নিজের সম্পর্কে ছোট ছোট বাক্য বলতে পার, আর ধীরে বলা সহজ ইংরেজি বুঝতে পার।",
    ielts: "Below the IELTS range",
    start: { lesson: "basic-05", label: "Stage 05", title: "Grammar fundamentals", href: "/outline#basic-stage-05" },
  },
  A2: {
    name: "Elementary",
    can: "You can manage everyday situations, like shopping, directions and short messages.",
    bn: "কেনাকাটা, রাস্তা চেনা, ছোট মেসেজের মতো দৈনন্দিন কাজ তুমি ইংরেজিতে চালিয়ে নিতে পার।",
    ielts: "Below the IELTS range",
    start: { lesson: "basic-06", label: "Stage 06", title: "Tenses & sentence structures", href: "/outline#basic-stage-06" },
  },
  B1: {
    name: "Intermediate",
    can: "You can follow clear English on familiar topics and explain your plans and opinions.",
    bn: "পরিচিত বিষয়ে পরিষ্কার ইংরেজি বুঝতে পার, আর নিজের পরিকল্পনা ও মতামত বলতে পার।",
    ielts: "About IELTS 4 to 5",
    start: { lesson: "basic-10", label: "Stage 10", title: "Intermediate English", href: "/outline#basic-stage-10" },
  },
  B2: {
    name: "Upper intermediate",
    can: "You can understand the main ideas of harder texts and join a conversation without much trouble.",
    bn: "কঠিন লেখার মূল কথা ধরতে পার, আর খুব বেশি না আটকে আলোচনায় অংশ নিতে পার।",
    ielts: "About IELTS 5.5 to 6.5",
    start: { lesson: "ielts-01", label: "Path to IELTS, Step 01", title: "How IELTS works", href: "/outline#ielts-step-01" },
  },
  C1: {
    name: "Advanced",
    can: "You understand long, demanding texts and catch what people mean without saying it directly. This is the highest level this check measures.",
    bn: "লম্বা ও কঠিন লেখা বোঝ, আর সরাসরি না বলা কথাও ধরতে পার। এই টেস্টে এটাই সবচেয়ে উঁচু লেভেল।",
    ielts: "About IELTS 7 to 8",
    start: { lesson: "ielts-01", label: "Path to IELTS, Step 01", title: "How IELTS works", href: "/outline#ielts-step-01" },
  },
};
