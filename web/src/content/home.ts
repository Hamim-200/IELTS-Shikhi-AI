import {
  ALargeSmall,
  Hash,
  Handshake,
  Languages,
  PenLine,
  Target,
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