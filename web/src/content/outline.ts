// Text for the Outline page (/outline). Edit wording here instead of in the components.
// Only describe things we really plan to teach, and never promise a band score.

export type OutlineTrackId = "basic" | "ielts";

export type OutlineStep = {
  /** Unique on the whole page. Used for the scroll links, for example "basic-stage-01". */
  id: string;
  /** Small label above the title, for example "Stage 01". */
  label: string;
  title: string;
  /** One sentence about the step. */
  summary: string;
  /** What students learn in this step. */
  points: string[];
  /** Optional small tags, for example "Bangla + English". */
  tags?: string[];
};

export type OutlinePhase = {
  /** Unique on the whole page, for example "basic-phase-1". */
  id: string;
  /** Small label, for example "Phase 1 · Stages 1–4". */
  label: string;
  title: string;
  text: string;
  steps: OutlineStep[];
};

export type OutlineTrack = {
  id: OutlineTrackId;
  /** Text on the toggle button. */
  label: string;
  /** Shorter toggle text for small phones. */
  shortLabel: string;
  title: string;
  description: string;
  /** Short facts shown as chips under the description. */
  facts: string[];
  phases: OutlinePhase[];
  /** The card at the end of the list. */
  finish: { title: string; text: string };
};

export const outlinePage = {
  title: "Our detailed outline",
  description:
    "Everything you will learn, step by step. Pick a track to see the full path, from the first letter to exam day.",
  toggleLabel: "Choose a track",
  tocTitle: "On this page",
  /** Button on the Basic English finish card. It switches to the IELTS track. */
  continueLabel: "Continue to Path to IELTS",
  /** Button on the IELTS finish card. */
  startLabel: "Get started",
};

export const outlineTracks: OutlineTrack[] = [
  {
    id: "basic",
    label: "The Basic English Journey",
    shortLabel: "Basic English",
    title: "The Basic English Journey",
    description:
      "Twelve stages that take you from the alphabet to confident, professional English. Early lessons are explained in Bangla and English, and the Bangla slowly gives way to English.",
    facts: ["12 stages", "3 phases", "Bangla + English"],
    phases: [
      {
        id: "basic-phase-1",
        label: "Phase 1 · Stages 1–4",
        title: "Build your foundation",
        text: "Start from zero. You do not need any English to begin.",
        steps: [
          {
            id: "basic-stage-01",
            label: "Stage 01",
            title: "Alphabet & pronunciation",
            summary: "Meet the 26 letters and the sounds they make.",
            points: [
              "Capital and small letters, A to Z",
              "Vowel and consonant sounds",
              "Saying each sound clearly, with listening practice",
              "Reading simple letter groups aloud",
            ],
            tags: ["Bangla + English"],
          },
          {
            id: "basic-stage-02",
            label: "Stage 02",
            title: "Numbers & basic vocabulary",
            summary: "Count, tell the time and name everyday things.",
            points: [
              "Numbers, prices and dates",
              "Days, months and telling the time",
              "Words for family, food, home and colours",
              "Simple spelling practice",
            ],
            tags: ["Bangla + English"],
          },
          {
            id: "basic-stage-03",
            label: "Stage 03",
            title: "Greetings & introductions",
            summary: "Say hello, introduce yourself and start a short conversation.",
            points: [
              "Greetings, thanks and polite words",
              "Introducing yourself and other people",
              "Asking and answering simple questions",
              "Short everyday conversations",
            ],
            tags: ["Bangla + English"],
          },
          {
            id: "basic-stage-04",
            label: "Stage 04",
            title: "Basic words & sentences",
            summary: "Put words together to make your first full sentences.",
            points: [
              "Nouns, verbs and adjectives",
              "Word order: subject, verb, object",
              "I am, you are, it is",
              "Making questions and negatives",
            ],
            tags: ["Bangla + English"],
          },
        ],
      },
      {
        id: "basic-phase-2",
        label: "Phase 2 · Stages 5–9",
        title: "Grow your core skills",
        text: "Grammar, reading, listening and writing, with more English in every lesson.",
        steps: [
          {
            id: "basic-stage-05",
            label: "Stage 05",
            title: "Grammar fundamentals",
            summary: "The small rules that make your English correct.",
            points: [
              "Articles: a, an and the",
              "Singular and plural",
              "Pronouns and prepositions",
              "Adjectives and adverbs",
            ],
          },
          {
            id: "basic-stage-06",
            label: "Stage 06",
            title: "Tenses & sentence structures",
            summary: "Talk about the past, the present and the future.",
            points: [
              "Present, past and future simple",
              "Continuous and perfect tenses",
              "Joining ideas with and, but and because",
              "Longer sentences with more than one idea",
            ],
          },
          {
            id: "basic-stage-07",
            label: "Stage 07",
            title: "Reading & comprehension",
            summary: "Read with understanding, not word by word.",
            points: [
              "Short stories, notices and messages",
              "Finding the main idea and key details",
              "Guessing new words from context",
              "Reading a little faster every week",
            ],
          },
          {
            id: "basic-stage-08",
            label: "Stage 08",
            title: "Listening & understanding",
            summary: "Follow real English when people speak.",
            points: [
              "Everyday conversations",
              "Catching names, numbers and places",
              "Following spoken instructions",
              "Getting used to different accents",
            ],
          },
          {
            id: "basic-stage-09",
            label: "Stage 09",
            title: "Writing & communication",
            summary: "Turn your sentences into clear messages.",
            points: [
              "From sentences to paragraphs",
              "Messages, emails and short notes",
              "Punctuation and capital letters",
              "Describing people, places and experiences",
            ],
          },
        ],
      },
      {
        id: "basic-phase-3",
        label: "Phase 3 · Stages 10–12",
        title: "Level up",
        text: "Speak and write with confidence, in English most of the time.",
        steps: [
          {
            id: "basic-stage-10",
            label: "Stage 10",
            title: "Intermediate English",
            summary: "Sound more natural in longer conversations.",
            points: [
              "Common phrasal verbs and expressions",
              "Conditionals: if sentences",
              "Passive voice and reported speech",
              "Talking at length about familiar topics",
            ],
          },
          {
            id: "basic-stage-11",
            label: "Stage 11",
            title: "Advanced English",
            summary: "Express opinions clearly and with good vocabulary.",
            points: [
              "Richer vocabulary and word partners",
              "Giving and supporting opinions",
              "Formal and informal English",
              "Fluency and natural pronunciation",
            ],
          },
          {
            id: "basic-stage-12",
            label: "Stage 12",
            title: "Professional communication",
            summary: "Use English at work and in your studies.",
            points: [
              "Job interviews and introducing yourself",
              "Presentations and meetings",
              "Professional emails",
              "A strong base for IELTS",
            ],
          },
        ],
      },
    ],
    finish: {
      title: "Ready for the next step",
      text: "With all 12 stages done, you have the base to start the Path to IELTS.",
    },
  },
  {
    id: "ielts",
    label: "Path to IELTS",
    shortLabel: "Path to IELTS",
    title: "Path to IELTS",
    description:
      "For IELTS Academic and General Training. Learn how the test works, train each module by question type, then practise under real exam timing.",
    facts: ["4 modules", "Academic & General Training", "Full mock tests"],
    phases: [
      {
        id: "ielts-phase-1",
        label: "Phase 1 · Steps 1–2",
        title: "Know the test",
        text: "Understand what IELTS asks of you, then plan your preparation.",
        steps: [
          {
            id: "ielts-step-01",
            label: "Step 01",
            title: "How IELTS works",
            summary: "The format, the timing and how band scores work.",
            points: [
              "Academic or General Training: which one you need",
              "The four modules: Listening, Reading, Writing and Speaking",
              "How the 0–9 band scale works",
              "What happens on test day",
            ],
          },
          {
            id: "ielts-step-02",
            label: "Step 02",
            title: "Your starting point & study plan",
            summary: "Find out where you are and what to work on first.",
            points: [
              "A short starting practice test",
              "A personal study roadmap",
              "Clear weekly goals",
              "What to practise first, and why",
            ],
          },
        ],
      },
      {
        id: "ielts-phase-2",
        label: "Phase 2 · Steps 3–7",
        title: "Train each module",
        text: "Practise by question type, so you know exactly what each question wants.",
        steps: [
          {
            id: "ielts-step-03",
            label: "Step 03",
            title: "Listening",
            summary: "4 parts, 40 questions, about 30 minutes.",
            points: [
              "Form, note and table completion",
              "Multiple choice and matching",
              "Map and plan labelling",
              "Spelling, numbers and common traps",
            ],
          },
          {
            id: "ielts-step-04",
            label: "Step 04",
            title: "Reading",
            summary: "3 sections, 40 questions, 60 minutes.",
            points: [
              "Academic passages and General Training texts",
              "True / False / Not Given",
              "Matching headings and sentence completion",
              "Skimming, scanning and managing your time",
            ],
          },
          {
            id: "ielts-step-05",
            label: "Step 05",
            title: "Writing Task 1",
            summary: "At least 150 words in about 20 minutes.",
            points: [
              "Academic: charts, tables, processes and maps",
              "General Training: formal and informal letters",
              "Writing a clear overview",
              "Comparing and grouping key information",
            ],
          },
          {
            id: "ielts-step-06",
            label: "Step 06",
            title: "Writing Task 2",
            summary: "At least 250 words in about 40 minutes.",
            points: [
              "Opinion, discussion and problem–solution essays",
              "Planning and building paragraphs",
              "Linking ideas clearly",
              "How the four marking criteria work",
            ],
          },
          {
            id: "ielts-step-07",
            label: "Step 07",
            title: "Speaking Parts 1, 2 & 3",
            summary: "A face-to-face talk of 11–14 minutes.",
            points: [
              "Part 1: questions about you and your life",
              "Part 2: one minute to prepare, then talk for up to two minutes",
              "Part 3: a deeper discussion",
              "Fluency, vocabulary, grammar and pronunciation",
            ],
          },
        ],
      },
      {
        id: "ielts-phase-3",
        label: "Phase 3 · Steps 8–10",
        title: "Test and improve",
        text: "Practise under real timing, learn from feedback and track your progress.",
        steps: [
          {
            id: "ielts-step-08",
            label: "Step 08",
            title: "Full-length mock tests",
            summary: "Sit a complete practice test under exam timing.",
            points: [
              "All four modules, timed like the real test",
              "Practise working under time pressure",
              "See where you lose time and marks",
            ],
          },
          {
            id: "ielts-step-09",
            label: "Step 09",
            title: "Feedback on your answers",
            summary: "Know what to fix after every answer.",
            points: [
              "Teachers review your Writing and Speaking",
              "AI practice estimates, not official IELTS scores",
              "A list of your most common mistakes",
            ],
          },
          {
            id: "ielts-step-10",
            label: "Step 10",
            title: "Progress & exam-day plan",
            summary: "Track your growth and get ready for the real test.",
            points: [
              "Progress tracking and insights",
              "An updated roadmap as you improve",
              "Time management and test-day strategy",
            ],
          },
        ],
      },
    ],
    finish: {
      title: "Go into exam day prepared",
      text: "Aim for your target band with a clear plan and plenty of practice. We help you prepare, but we cannot guarantee exam results.",
    },
  },
];