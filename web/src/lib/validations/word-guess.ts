import { z } from "zod";
import { gapSentence, MAX_LETTERS, MIN_LETTERS, WORD_LEVELS, type WordGame } from "@/lib/games/word-guess/types";

// Rules for the teacher's word forms (Word Guess and Vocabulary Match). The browser uses them for instant messages; the server checks them again.

export const MAX_WORDS_PER_UPLOAD = 100;

const fields = z.object({
  word: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z]*$/, "Use only English letters, no spaces or hyphens.")
    .min(MIN_LETTERS, `Use a word with ${MIN_LETTERS} to ${MAX_LETTERS} letters.`)
    .max(MAX_LETTERS, `Use a word with ${MIN_LETTERS} to ${MAX_LETTERS} letters.`),
  level: z.enum(WORD_LEVELS, "Choose a level: A1, A2, B1, B2 or C1."),
  meaningBn: z.string().trim().max(120, "The Bangla meaning can have at most 120 characters.").regex(/[\u0980-\u09FF]/, "Write the meaning in Bangla."),
  meaning: z.string().trim().max(160, "The English meaning can have at most 160 characters."),
  example: z.string().trim().max(200, "The example can have at most 200 characters."),
  synonym: z.string().trim().toLowerCase().max(40, "The synonym can have at most 40 characters.").regex(/^[a-z' -]*$/, "Write the synonym in English letters."),
  synonymBn: z.string().trim().max(120, "The Bangla of the synonym can have at most 120 characters."),
});
const otherSynonym = [(data: { word: string; synonym: string }) => data.synonym !== data.word, "The synonym must be a different word."] as const;

/** A Word Guess word. */
export const wordSchema = fields.refine(...otherSynonym);

/** A Vocabulary Match word: phrases are fine, but it needs a synonym and an example to be matched with. */
export const matchWordSchema = fields
  .extend({
    word: z.string().trim().toLowerCase().min(2, "Write the word.").max(24, "Use at most 24 letters.").regex(/^[a-z][a-z' -]*$/, "Use only English letters."),
    synonym: fields.shape.synonym.min(1, "Add a synonym. Students match it with the word."),
    example: fields.shape.example.min(1, "Add an example with the word in it."),
  })
  .refine(...otherSynonym)
  .refine((data) => gapSentence(data) !== null, "The example must have the word in it, written the same way.");
export type WordData = z.infer<typeof wordSchema>;
/** What the form holds while someone is typing. */
export type WordRow = { [key in keyof WordData]: string };

export const wordSchemas = { "word-guess": wordSchema, "vocabulary-match": matchWordSchema };
export const wordListSchema = (game: WordGame) => z.array(wordSchemas[game]).min(1, "Add at least one word.").max(MAX_WORDS_PER_UPLOAD, `Add at most ${MAX_WORDS_PER_UPLOAD} words at a time.`);
