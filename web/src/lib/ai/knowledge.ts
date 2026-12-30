import "server-only";
import { siteConfig } from "@/config/site";
import { plans, ACCESS_MONTHS, formatTaka } from "@/content/pricing";
import { outlineTracks } from "@/content/outline";
import { freeBooks } from "@/content/free-resources";
import { games } from "@/content/games";
import { faq } from "@/content/home";

// Facts about IELTS Shikhi AI that the helper may use in its answers.
// Built from the same content files as the pages, so the helper never
// quotes an old price or a stage that doesn't exist.

function pricingFacts() {
  return plans
    .map((plan) => {
      const included = plan.included
        .map((item) => `    - ${item.text}${item.soon ? " (coming soon, not live yet)" : ""}`)
        .join("\n");
      return `- ${plan.name}: ${formatTaka(plan.price)} for ${ACCESS_MONTHS} months. ${plan.tagline}\n${included}`;
    })
    .join("\n");
}

function outlineFacts() {
  return outlineTracks
    .map((track) => {
      const phases = track.phases
        .map((phase) => {
          const steps = phase.steps.map((step) => `${step.label}: ${step.title}`).join("; ");
          return `  - ${phase.title}: ${steps}`;
        })
        .join("\n");
      return `- ${track.title}: ${track.description}\n${phases}`;
    })
    .join("\n");
}

function gameFacts() {
  return games.map((game) => `- ${game.title} (/games/${game.slug}): ${game.subtitle}`).join("\n");
}

function faqFacts() {
  return faq.items.map((item) => `Q: ${item.q}\nA: ${item.a}`).join("\n");
}

// General IELTS facts the helper can rely on. Check them once a year against
// ielts.org / British Council, because the test can change.
const IELTS_FACTS = `
- Two versions: Academic (university, professional registration) and General Training (work, migration, school). Listening and Speaking are the same in both; Reading and Writing differ.
- Listening: about 30 minutes, 4 parts, 40 questions. Paper test: +10 minutes to transfer answers. Computer test: 2 minutes to check answers.
- Reading: 60 minutes, 3 sections, 40 questions. No extra transfer time.
- Writing: 60 minutes. Task 1 at least 150 words (about 20 minutes): Academic describes a chart, graph, table, map or process; General Training writes a letter. Task 2 at least 250 words (about 40 minutes): an essay. Task 2 counts twice as much as Task 1.
- Writing criteria: Task Achievement (Task 1) / Task Response (Task 2), Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy (each 25%).
- Speaking: 11–14 minutes, face to face with an examiner. Part 1 introduction and familiar topics (4–5 min), Part 2 long turn with a cue card (1 min to prepare, speak 1–2 min), Part 3 discussion (4–5 min).
- Speaking criteria: Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, Pronunciation.
- Bands 0–9 for each skill. The overall band is the average of the four, rounded to the nearest half band (.25 rounds up to .5, .75 rounds up to the next whole band).
- Listening and Reading: 1 mark per question, raw score out of 40 converted to a band.
- Paper and computer-delivered tests exist; results for computer tests usually come in a few days, paper in about 13 days.
`.trim();

export function siteKnowledge() {
  const pages = siteConfig.nav.map((link) => `${link.label} (${link.href})`).join(", ");

  return `
ABOUT IELTS SHIKHI AI
${siteConfig.name} is an independent online platform for Bangla speakers. ${siteConfig.description}
Tagline: ${siteConfig.tagline}
Roles: Student, Teacher, Admin. New student and teacher accounts are checked and approved by the admin before full access.
Status: the platform is new and still being built. Accounts, the Outline page, the level check, Pricing and payments work. Lessons and the games are being added step by step, so some pages still say "opens soon". If asked whether a lesson or feature is ready, say it may still be on the way and suggest checking that page.
Main pages: ${pages}. Also: Log in (/login), Register (/register), Dashboard (/dashboard), Level check (/level-check: free, 12 to 24 questions, about 10 minutes, estimates a CEFR level from A1 to C1 and suggests a starting stage), Free resources (/free-resources: ${freeBooks.map((book) => book.title).join(" and ")}, free books anyone can read on the site; downloading the PDF needs a login), Terms (/terms), Privacy (/privacy), Refund policy (/refund).

LEARNING TRACKS (from the Outline page)
${outlineFacts()}

PLANS AND PRICES (paid in Taka through Stripe; paying again adds ${ACCESS_MONTHS} more months)
There is also a free plan with limited access. Details are on /pricing.
${pricingFacts()}

GAMES (on /games, being built one at a time, may say "opens soon")
${gameFacts()}

HOMEPAGE FAQ (if this disagrees with PLANS AND PRICES, the plans are correct)
${faqFacts()}

IELTS TEST FACTS
${IELTS_FACTS}

DISCLAIMER
${siteConfig.disclaimer}
`.trim();
}
