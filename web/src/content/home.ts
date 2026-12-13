import {
  ALargeSmall,
  Compass,
  FilePenLine,
  Globe,
  Hash,
  Handshake,
  Languages,
  MessageCircleWarning,
  PenLine,
  SpellCheck,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react";

// Text for the homepage sections. Edit wording here instead of in the components.

export type TrackId = "basic" | "ielts";

export type TrackItem = {
  text: string;
  /** A stage number shown instead of a check mark, for example "05". */
  stage?: string;
  /** Marks a feature that is planned but not available yet. */
  soon?: boolean;
};

export type Track = {
  id: TrackId;
  title: string;
  /** Small line under the title. */
  badge: string;
  href: string;
  icon: LucideIcon;
  items: TrackItem[];
};

export type FoundationStep = { label: string; icon: LucideIcon };

export const choosePath: {
  eyebrow: string;
  title: string;
  description: string;
  startLabel: string;
  foundation: { title: string; badge: string; steps: FoundationStep[] };
  chooseLabel: string;
  tracks: Track[];
  goal: { title: string; text: string };
} = {
  eyebrow: "Choose your path",
  title: "Where do you want to start?",
  description:
    "One strong foundation. Two clear paths. Start from the first letter, or jump straight to IELTS when you are ready.",
  startLabel: "Start your journey here",
  foundation: {
    title: "Build your foundation",
    badge: "Stages 1–4",
    steps: [
      { label: "Alphabet & pronunciation", icon: ALargeSmall },
      { label: "Numbers & basic vocabulary", icon: Hash },
      { label: "Greetings & introductions", icon: Handshake },
      { label: "Basic words & sentences", icon: PenLine },
    ],
  },
  chooseLabel: "Then choose your track",
  tracks: [
    {
      id: "basic",
      title: "Basic English Track",
      badge: "Stages 5–12",
      href: "/outline",
      icon: Languages,
      items: [
        { stage: "05", text: "Grammar fundamentals" },
        { stage: "06", text: "Tenses & sentence structures" },
        { stage: "07", text: "Reading & comprehension" },
        { stage: "08", text: "Listening & understanding" },
        { stage: "09", text: "Writing & communication" },
        { stage: "10", text: "Intermediate English" },
        { stage: "11", text: "Advanced English" },
        { stage: "12", text: "Professional communication" },
      ],
    },
    {
      id: "ielts",
      title: "IELTS Preparation Track",
      badge: "Academic & General Training",
      href: "/skills",
      icon: Target,
      items: [
        { text: "Listening practice by question type" },
        { text: "Reading practice by question type" },
        { text: "Writing Task 1 & Task 2" },
        { text: "Speaking Parts 1, 2 & 3" },
        { text: "Full-length mock tests" },
        { text: "Personal study roadmap" },
        { text: "Progress tracking & insights" },
        { text: "AI feedback on your answers", soon: true },
      ],
    },
  ],
  goal: { title: "Reach your goal", text: "Speak, write and test with confidence." },
};


// The "gap" section: learner problems as puzzle pieces, and IELTS Shikhi AI as the piece that fills the gap.
export type GapProblem = {
  id: string;
  /** The problem in one sentence. */
  title: string;
  /** The same problem split over three short lines, to fit on a puzzle piece. */
  lines: [string, string, string];
  /** How the platform helps. Only describe things we really plan to build. */
  solution: string;
  icon: LucideIcon;
  /** Piece colors: [stronger, lighter]. */
  colors: [string, string];
};

export const gap: {
  lead: string;
  accent: string;
  hint: string;
  /** Left to right on the arc: three on the left, three on the right. */
  problems: GapProblem[];
  bridge: { title: string; subtitle: string; text: string };
} = {
  lead: "Many learners want to speak English, but something stops them.",
  accent: "IELTS Shikhi AI bridges the gap",
  hint: "Hover or tap a piece to see how we help.",
  problems: [
    {
      id: "fear",
      title: "Fear of speaking English",
      lines: ["Fear of", "speaking", "English"],
      solution: "Start with simple sentences and build up step by step, with explanations in Bangla.",
      icon: MessageCircleWarning,
      colors: ["#7fd0a2", "#d3f0e0"],
    },
    {
      id: "start",
      title: "Don't know how to start",
      lines: ["Don't know", "how to", "start"],
      solution: "Begin at the alphabet. A clear path always shows you the next step.",
      icon: Compass,
      colors: ["#e6cf8e", "#f7efd6"],
    },
    {
      id: "grammar",
      title: "Grammar feels confusing",
      lines: ["Grammar", "feels", "confusing"],
      solution: "Short grammar lessons with simple Bangla explanations and practice.",
      icon: SpellCheck,
      colors: ["#bfc3d3", "#e8e9f0"],
    },
    {
      id: "native",
      title: "Want to speak like a native",
      lines: ["Want to", "speak like", "a native"],
      solution: "Work on pronunciation and vocabulary, from basic to advanced English.",
      icon: Globe,
      colors: ["#9fabe6", "#dbe0f7"],
    },
    {
      id: "feedback",
      title: "No one to correct my mistakes",
      lines: ["No one to", "correct my", "mistakes"],
      solution: "Get feedback on your writing and speaking. AI feedback is coming soon.",
      icon: FilePenLine,
      colors: ["#9cc4e6", "#d9eaf6"],
    },
    {
      id: "score",
      title: "Want a high IELTS score",
      lines: ["Want a high", "IELTS", "score"],
      solution: "Practice all four skills with full mock tests and a personal study plan.",
      icon: Trophy,
      colors: ["#a9dcbc", "#e2f4e9"],
    },
  ],
  bridge: {
    title: "IELTS",
    subtitle: "Shikhi AI",
    text: "Fills every gap above with a clear, step-by-step path from the first letter to IELTS.",
  },
};


// The features section: what is available in IELTS Shikhi AI.
export type Feature = {
  id: string;
  title: string;
  /** The big sentence on the left while this card is in front. */
  statement: string;
  description: string;
  /** Tailwind gradient classes for the card. */
  gradient: string;
  /** Marks a feature that is planned but not available yet. */
  soon?: boolean;
};

export const features: { eyebrow: string; lead: string; accent: string; items: Feature[] } = {
  eyebrow: "What you get",
  lead: "Everything you need,",
  accent: "in one place",
  items: [
    {
      id: "basic",
      title: "Basic English Path",
      statement: "Start from zero, even if you cannot speak a word yet.",
      description:
        "From the alphabet and pronunciation to grammar, tenses and professional English, with Bangla explanations that slowly give way to English.",
      gradient: "from-blue-600 via-indigo-700 to-slate-900",
    },
    {
      id: "skills",
      title: "IELTS Skills Practice",
      statement: "Practice every part of the IELTS exam.",
      description:
        "Listening, Reading, Writing Task 1 and 2, and Speaking Parts 1 to 3, organised by question type, for both Academic and General Training.",
      gradient: "from-teal-600 via-teal-700 to-cyan-950",
    },
    {
      id: "mock",
      title: "Mock Tests & Roadmap",
      statement: "Test yourself the way the real exam does.",
      description:
        "Full-length mock tests, progress tracking and a personal study roadmap that shows what to practise next.",
      gradient: "from-orange-600 via-rose-600 to-fuchsia-900",
    },
    {
      id: "ai",
      title: "AI Feedback",
      statement: "Know what to fix after every answer.",
      description:
        "Grammar correction, writing and speaking feedback and pronunciation help. These are practice estimates, not official IELTS scores.",
      gradient: "from-violet-600 via-purple-700 to-indigo-950",
      soon: true,
    },
    {
      id: "community",
      title: "Games & Teacher Support",
      statement: "Learn with games, and with real teachers.",
      description:
        "Vocabulary and typing games make daily practice fun, and teachers can review your work and guide you.",
      gradient: "from-emerald-600 via-green-700 to-teal-950",
    },
  ],
};