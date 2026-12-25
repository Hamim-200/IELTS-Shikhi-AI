import type { Review } from "@/types/review";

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
  startLabel: "Find Your Stage",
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
      href: "/outline",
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
  /** Short bullet points that fill the card. */
  points: string[];
  /** Card colors: [dark base, glow at the top left, glow at the bottom right]. */
  palette: [string, string, string];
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
      points: [
        "Alphabet, pronunciation, numbers and greetings",
        "Grammar, tenses and sentence building",
        "Reading, listening, writing and speaking",
        "Bangla explanations that slowly give way to English",
      ],
      palette: ["#14245f", "#3b6cff", "#b8892f"],
    },
    {
      id: "skills",
      title: "IELTS Skills Practice",
      statement: "Practice every part of the IELTS exam.",
      points: [
        "Listening and Reading, by question type",
        "Writing Task 1 and Task 2",
        "Speaking Parts 1, 2 and 3",
        "Academic and General Training",
      ],
      palette: ["#0a3d44", "#0f9488", "#2b8fd0"],
    },
    {
      id: "mock",
      title: "Mock Tests & Roadmap",
      statement: "Test yourself the way the real exam does.",
      points: [
        "Full-length mock tests",
        "Progress tracking and insights",
        "A personal study roadmap",
        "Clear next steps after every test",
      ],
      palette: ["#4a1636", "#ea580c", "#c02672"],
    },
    {
      id: "ai",
      title: "AI Feedback",
      statement: "Know what to fix after every answer.",
      points: [
        "Grammar correction",
        "Writing and speaking feedback",
        "Pronunciation help",
        "Practice estimates, not official IELTS scores",
      ],
      palette: ["#24135c", "#7c3aed", "#1893b8"],
    },
    {
      id: "community",
      title: "Games & Teacher Support",
      statement: "Learn with games, and with real teachers.",
      points: [
        "Vocabulary games",
        "Typing games",
        "Teachers review your work",
        "Guidance and feedback from real people",
      ],
      palette: ["#0c3b2e", "#059669", "#a3801a"],
    },
  ],
};

// The FAQ section.
export const faq: { eyebrow: string; title: string; text: string; items: { q: string; a: string }[] } = {
  eyebrow: "FAQ",
  title: "Questions, answered.",
  text: "Straight answers about how IELTS Shikhi AI works, and what it can and cannot do.",
  items: [
    {
      q: "Can a complete beginner start here?",
      a: "Yes. The Basic English path begins with the alphabet and pronunciation, then moves step by step through words, sentences and grammar. You do not need any English to begin.",
    },
    {
      q: "Are the lessons in Bangla or English?",
      a: "Both. Early lessons are explained in Bangla and English, and the Bangla support gradually fades as your English grows.",
    },
    {
      q: "Which IELTS skills can I practise?",
      a: "All four: Listening, Reading, Writing (Task 1 and Task 2) and Speaking (Parts 1, 2 and 3). Practice is organised by question type, so you can work on exactly what you need.",
    },
    {
      q: "Do you cover Academic and General Training?",
      a: "Yes. The platform is planned for both IELTS Academic and IELTS General Training, with the differences between them explained clearly.",
    },
    {
      q: "How do the mock tests work?",
      a: "Mock tests let you practise a full exam under timed conditions and see how you are progressing. The free plan includes sample mock tests, and Premium unlocks the full set.",
    },
    {
      q: "Do you guarantee a band score?",
      a: "No, and no honest course can. Your result depends on your starting level, your effort and the exam itself. We give you clear practice, feedback and a plan to prepare as well as you can.",
    },
    {
      q: "Is the AI feedback an official IELTS score?",
      a: "No. AI feedback is a practice estimate to help you spot mistakes and improve. It is not an official score and it is not given by an IELTS examiner.",
    },
    {
      q: "Can teachers review my work?",
      a: "Yes. Teachers can review the work of the students assigned to them, give feedback and follow their progress.",
    },
    {
      q: "Is it free to start?",
      a: "There will be a free plan with demo lessons, limited practice and a sample mock test, and a Premium plan with full access. Prices are not decided yet, and the platform is still being built, so registration opens soon.",
    },
    {
      q: "Are you connected to the IELTS organisations?",
      a: "No. IELTS Shikhi AI is an independent learning platform and is not affiliated with or endorsed by the owners of IELTS.",
    },
  ],
};

// Demo reviews. Real reviews will replace these after students submit them and an admin approves them.
export const demoReviews: Review[] = [
  { id: "d1", name: "Rahim A.", goal: "Basic English learner", rating: 5, demo: true, text: "I could not say one full sentence before. Starting from the alphabet with Bangla explanations made me feel safe." },
  { id: "d2", name: "Nusrat J.", goal: "IELTS learner", rating: 5, demo: true, text: "Practising by question type finally showed me what the Reading section is really asking." },
  { id: "d3", name: "Tanvir H.", goal: "Basic English learner", rating: 5, demo: true, text: "Short grammar lessons in simple Bangla. Tenses are not scary for me anymore." },
  { id: "d4", name: "Mim S.", goal: "IELTS learner", rating: 4, demo: true, text: "The study roadmap tells me what to practise next, so I never waste time deciding." },
  { id: "d5", name: "Sabbir K.", goal: "Speaking practice", rating: 5, demo: true, text: "Speaking step by step took away my fear of talking to foreigners." },
  { id: "d6", name: "Farhana R.", goal: "Basic English learner", rating: 5, demo: true, text: "The vocabulary and typing games make daily practice something I look forward to." },
  { id: "d7", name: "Arif M.", goal: "IELTS learner", rating: 4, demo: true, text: "Mock tests helped me get used to the time pressure before exam day." },
  { id: "d8", name: "Tasnim B.", goal: "Writing practice", rating: 5, demo: true, text: "My teacher's feedback on Writing Task 2 was clear, kind and easy to act on." },
];

// The "Find your starting stage" section. The questions are in content/level-check.ts.
export const levelCheck: {
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
  points: string[];
  cta: { label: string; href: string };
  note: string;
  preview: { label: string; result: string; stage: number; total: number };
} = {
  eyebrow: "Free level check",
  title: "Not sure where to start?",
  accent: "Find your starting stage",
  description:
    "Answer a few quick questions and we will suggest the stage that fits you, so you never repeat what you already know.",
  points: [
    "12 to 24 short questions, about 10 minutes",
    "Shows your level from A1 to C1 and the stage to start from",
    "Free, and no account needed",
  ],
  cta: { label: "Find your starting stage", href: "/level-check" },
  note: "A practice estimate, not an official test.",
  // A sample result for the picture on the right. It is labelled as an example on the page.
  preview: { label: "Example result", result: "You could start at", stage: 5, total: 12 },
};

// The last band before the footer: asks the visitor to start.
export const finalCta: {
  title: string;
  bangla: string;
  text: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
} = {
  title: "Start from your level today",
  bangla: "আপনার লেভেল থেকে আজই শুরু করুন, বাংলা আর ইংরেজিতে।",
  text: "From the first letter to IELTS, one clear step at a time. We help you prepare, but we cannot guarantee exam results.",
  primary: { label: "Register", href: "/register" },
  secondary: { label: "Find your starting stage", href: "/level-check" },
};