// All wording and prices for the Pricing page (/pricing) and the payment pages.
// The server also reads the prices from here when it opens Stripe Checkout,
// so changing a price here changes what students pay.

/** One id per plan. Saved with each payment, so don't rename an id after launch. */
export const PLAN_IDS = ["basic-english", "ielts", "mock-10"] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export function isPlanId(value: unknown): value is PlanId {
  return typeof value === "string" && (PLAN_IDS as readonly string[]).includes(value);
}

/** Every plan gives this many months of access. Paying again adds the same amount on top. */
export const ACCESS_MONTHS = 6;

/** Stripe currency code (lowercase). Prices below are in whole Taka. */
export const CURRENCY = "bdt";

export type Plan = {
  id: PlanId;
  name: string;
  /** Who the plan is for, in one short line. */
  tagline: string;
  /** Price in whole Taka for 6 months. */
  price: number;
  /** Shown in Stripe Checkout under the plan name. */
  checkoutDescription: string;
  /** Shown on the card: 4 short points. */
  highlights: string[];
  /** Shown under "Check details": everything the plan includes. */
  included: { text: string; soon?: boolean }[];
  /** The middle card gets the dark "Most popular" look. */
  featured?: boolean;
};

export const plans: Plan[] = [
  {
    id: "basic-english",
    name: "Start Your English Journey",
    tagline: "For learners starting from zero or rebuilding the basics.",
    price: 5000,
    checkoutDescription: "The Basic English Journey: all 12 stages for 6 months.",
    highlights: [
      "All 12 stages, from the alphabet up",
      "Grammar, vocabulary and pronunciation",
      "Explanations in Bangla and English",
      "Practice after every lesson",
    ],
    included: [
      { text: "All 12 Basic English stages in 3 phases: build your foundation, grow your core skills, level up" },
      { text: "Grammar, vocabulary, pronunciation and everyday speaking lessons" },
      { text: "Explanations in Bangla and English for every lesson" },
      { text: "Practice exercises after every lesson, with answers explained" },
      { text: "All learning games: typing, word guess, vocabulary match, sentence builder" },
      { text: "Progress tracking through every stage" },
      { text: "A clear next step into Path to IELTS when you finish" },
    ],
  },
  {
    id: "ielts",
    name: "IELTS Preparation",
    tagline: "For Academic and General Training candidates.",
    price: 10000,
    checkoutDescription: "Path to IELTS: all four modules and mock tests for 6 months.",
    featured: true,
    highlights: [
      "Listening and Reading by question type",
      "Writing Task 1 and Task 2",
      "Speaking Parts 1, 2 and 3",
      "Full-length mock tests",
    ],
    included: [
      { text: "Academic and General Training, all four modules" },
      { text: "Listening and Reading practice for every question type, with answers explained" },
      { text: "Writing Task 1 and Task 2 lessons, structures and model answers" },
      { text: "Speaking Parts 1, 2 and 3 with sample questions and useful language" },
      { text: "Full-length mock tests under real timing" },
      { text: "A personal study roadmap and progress insights" },
      { text: "Explanations in Bangla and English" },
      { text: "AI feedback on Writing and Speaking", soon: true },
    ],
  },
  {
    id: "mock-10",
    name: "10 Mock Test Bundle",
    tagline: "For learners who want exam practice under real timing.",
    price: 600,
    checkoutDescription: "10 full-length IELTS mock tests, open for 6 months.",
    highlights: [
      "10 full-length IELTS mock tests",
      "All four modules, timed like the real test",
      "Answers explained after each test",
      "Score report for every test",
    ],
    included: [
      { text: "10 full-length mock tests: Listening, Reading, Writing and Speaking" },
      { text: "Academic or General Training" },
      { text: "Timed like the real test, so you get used to the pressure" },
      { text: "Listening and Reading marked straight away, with every answer explained" },
      { text: "A score report after each test, and your scores side by side" },
      { text: "Take the tests whenever you are ready within your 6 months" },
    ],
  },
];

export function getPlan(id: PlanId): Plan {
  return plans.find((plan) => plan.id === id)!;
}

/** "৳5,000" */
export function formatTaka(amount: number) {
  return `৳${amount.toLocaleString("en-US")}`;
}

/** "18 June 2027" */
export function formatAccessDate(date: Date) {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" });
}

// What the free plan gets compared with each paid plan.
// true = included, false = not included, text = included with a limit.
export type Cell = boolean | string;

export type CompareRow = {
  feature: string;
  free: Cell;
  plans: Record<PlanId, Cell>;
};

export const compareGroups: { title: string; rows: CompareRow[] }[] = [
  {
    title: "English foundation",
    rows: [
      {
        feature: "Basic English stages",
        free: "Stage 1 demo",
        plans: { "basic-english": "All 12", ielts: false, "mock-10": false },
      },
      {
        feature: "Grammar, vocabulary and pronunciation lessons",
        free: "Demo lessons",
        plans: { "basic-english": true, ielts: false, "mock-10": false },
      },
      {
        feature: "Explanations in Bangla and English",
        free: true,
        plans: { "basic-english": true, ielts: true, "mock-10": true },
      },
    ],
  },
  {
    title: "IELTS preparation",
    rows: [
      {
        feature: "Listening and Reading by question type",
        free: "Limited",
        plans: { "basic-english": false, ielts: true, "mock-10": false },
      },
      {
        feature: "Writing Task 1 and Task 2 lessons",
        free: false,
        plans: { "basic-english": false, ielts: true, "mock-10": false },
      },
      {
        feature: "Speaking Parts 1, 2 and 3",
        free: false,
        plans: { "basic-english": false, ielts: true, "mock-10": false },
      },
      {
        feature: "Personal study roadmap",
        free: false,
        plans: { "basic-english": false, ielts: true, "mock-10": false },
      },
      {
        feature: "AI feedback on Writing and Speaking",
        free: false,
        plans: { "basic-english": false, ielts: "Coming soon", "mock-10": false },
      },
    ],
  },
  {
    title: "Mock tests",
    rows: [
      {
        feature: "Full-length mock tests",
        free: "1 sample",
        plans: { "basic-english": false, ielts: true, "mock-10": "10 tests" },
      },
      {
        feature: "Answers explained after each test",
        free: "Sample only",
        plans: { "basic-english": false, ielts: true, "mock-10": true },
      },
      {
        feature: "Score report for every test",
        free: false,
        plans: { "basic-english": false, ielts: true, "mock-10": true },
      },
    ],
  },
  {
    title: "Extras",
    rows: [
      {
        feature: "Learning games",
        free: "Some",
        plans: { "basic-english": "All", ielts: "All", "mock-10": "Some" },
      },
      {
        feature: "Progress tracking",
        free: "Basic",
        plans: { "basic-english": true, ielts: true, "mock-10": true },
      },
      {
        feature: "Access",
        free: "No time limit",
        plans: { "basic-english": "6 months", ielts: "6 months", "mock-10": "6 months" },
      },
    ],
  },
];

export const pricingPage = {
  eyebrow: "Pricing",
  title: "Pick the plan for your goal",
  description: "Pay once and learn for 6 months. Renew whenever you need more time.",
  facts: ["Prices in Taka", "6 months of access", "Secure card payment with Stripe"],
  perPeriod: "/ 6 months",
  popularLabel: "Most popular",
  detailsButton: "Check details",
  hideDetailsButton: "Hide details",
  checkoutButton: "Checkout",
  renewButton: "Renew",
  loadingButton: "Opening checkout…",
  activeLabel: (date: string) => `Active until ${date}`,
  soonLabel: "Coming soon",
  details: {
    includedTitle: "Everything included",
    compareTitle: (plan: string) => `Free plan vs ${plan}`,
    freeColumn: "Free",
    missingTitle: "Not in the free plan",
    close: "Close details",
    renewNote:
      "You get 6 months from the day you pay. Renew any time: if you still have time left, the new 6 months are added on top.",
    refund: { label: "Refund Policy", href: "/refund" },
  },
  compare: {
    eyebrow: "Compare",
    title: "Free plan and all plans side by side",
    featureColumn: "What you get",
  },
  cta: {
    title: "Not sure where to start?",
    text: "Take the free level check, then pick the plan that fits.",
    primary: { label: "Find your starting stage", href: "/level-check" },
    secondary: { label: "See the outline", href: "/outline" },
  },
  cancelledNotice: "Payment was cancelled. You were not charged.",
  failedNotice: "The payment didn't go through, so you were not charged. Please try again.",
  note: "IELTS Shikhi AI helps you prepare, but we can't guarantee an exam result.",
  errors: {
    notStudent: "Plans are for student accounts. Teachers and admins already have the access they need.",
    pending: "Your account is waiting for approval. You can buy a plan once the admin approves it.",
    rejected: "Your account wasn't approved, so you can't buy a plan. Please contact us.",
    noProfile: "Please finish your profile first.",
    unavailable: "Payments aren't switched on yet. Please try again later.",
    generic: "We couldn't open checkout. Please try again.",
  },
};

export const successPage = {
  paidTitle: "Payment received",
  activeText: (plan: string, date: string) => `${plan} is active until ${date}.`,
  pendingText:
    "We're switching on your plan now. This usually takes a few seconds. Refresh this page if it doesn't update.",
  unpaidTitle: "Payment not finished",
  unpaidText: "This payment didn't go through, so you were not charged. You can try again from the Pricing page.",
  notFoundTitle: "We couldn't find this payment",
  notFoundText: "Open the Pricing page to see your plans.",
  dashboard: { label: "Go to dashboard", href: "/dashboard" },
  pricing: { label: "Back to pricing", href: "/pricing" },
};
