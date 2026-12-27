import { gamesPage } from "@/content/games";

// The four kinds of game material teachers upload in the dashboard, and the review by the admin.

export const MATERIAL_GAMES = ["typing", "word-guess", "vocabulary-match", "sentence-builder"] as const;
export type MaterialGame = (typeof MATERIAL_GAMES)[number];

export const materialInfo: Record<MaterialGame, { title: string; one: string; many: string; text: string; add: string; gameHref: string }> = {
  typing: {
    title: "Typing passages",
    one: "passage",
    many: "passages",
    text: "A title, a paragraph, its Bangla meaning and the important words, for the Typing Speed Test.",
    add: "New passage",
    gameHref: `${gamesPage.back.href}/typing-speed-test`,
  },
  "word-guess": {
    title: "Word Guess",
    one: "word",
    many: "words",
    text: "Single words with their Bangla meaning. Words with a synonym and an example also go into Vocabulary Match.",
    add: "Add words",
    gameHref: `${gamesPage.back.href}/word-guess`,
  },
  "vocabulary-match": {
    title: "Vocabulary Match",
    one: "word",
    many: "words",
    text: "Words or short phrases with their Bangla meaning, a synonym and an example.",
    add: "Add words",
    gameHref: `${gamesPage.back.href}/vocabulary-match`,
  },
  "sentence-builder": {
    title: "Sentence Builder",
    one: "sentence set",
    many: "sentence sets",
    text: "One grammar pattern with five sentences, their Bangla and an extra brick that doesn't belong.",
    add: "Add sentences",
    gameHref: `${gamesPage.back.href}/sentence-builder`,
  },
};

export const MATERIALS_HOME = "/dashboard/game-materials";
export const materialHref = (game: MaterialGame) => `${MATERIALS_HOME}/${game}`;
export const isMaterialGame = (value: string): value is MaterialGame => (MATERIAL_GAMES as readonly string[]).includes(value);
export const countOf = (game: MaterialGame, count: number) => `${count} ${materialInfo[game][count === 1 ? "one" : "many"]}`;

/** waiting: only the teacher and the admin see it. approved: students get it. returned: the teacher should change it. */
export type ReviewState = "waiting" | "approved" | "returned";

/** The review fields on every uploaded item. Items from before the review existed have none, and stay public. */
export type Reviewed = {
  review?: ReviewState;
  /** What the admin wrote when sending it back. */
  reviewNote?: string;
  /** When it was uploaded or last changed by the teacher. */
  submittedAt?: Date;
};
