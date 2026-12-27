import { z } from "zod";
import { FLOORS, toBricks } from "@/lib/games/sentence-builder/types";
import { WORD_LEVELS } from "@/lib/games/word-guess/types";

// Rules for the teacher's sentence sets (Sentence Builder). The browser uses them for instant messages; the server checks them again.

export const MAX_SETS_PER_UPLOAD = 20;
const MIN_BRICKS = 3;
const MAX_BRICKS = 14;

const sentenceSchema = z
  .object({
    text: z.string().trim().max(200, "Use at most 200 characters for a sentence."),
    bangla: z.string().trim().max(240, "Use at most 240 characters for the Bangla.").regex(/[\u0980-\u09FF]/, "Write the sentence in Bangla too."),
    spare: z.string().trim().min(1, "Add an extra brick that doesn't belong.").max(40, "Use at most 40 characters for the extra brick."),
  })
  .superRefine(({ text, spare }, context) => {
    const bricks = toBricks(text);
    const problem =
      bricks.length < MIN_BRICKS || bricks.length > MAX_BRICKS ? `A sentence needs ${MIN_BRICKS} to ${MAX_BRICKS} bricks.`
      : bricks.some((brick) => brick.length > 40) ? "One brick is too long. Put a / where a new brick starts."
      : !/^["'“]?[A-Z0-9]/.test(bricks[0]) ? "Start the sentence with a capital letter."
      : !/[.!?]["'”]?$/.test(bricks[bricks.length - 1]) ? "End the sentence with a full stop or a question mark."
      : bricks.includes(spare) ? "The extra brick is already in the sentence. Use a word that doesn't belong."
      : null;
    if (problem) context.addIssue({ code: "custom", message: problem });
  });

export const sentenceSetSchema = z.object({
  level: z.enum(WORD_LEVELS, "Choose a level: A1, A2, B1, B2 or C1."),
  name: z.string().trim().min(2, "Give the grammar pattern a name.").max(60, "Use at most 60 characters for the name."),
  tip: z.string().trim().min(5, "Write a short tip about the grammar.").max(240, "Use at most 240 characters for the tip."),
  pattern: z.string().trim().max(120, "Use at most 120 characters for the pattern."),
  sentences: z.array(sentenceSchema).length(FLOORS, `Write ${FLOORS} sentences. Each one is a floor of the building.`),
});
export type SentenceSetData = z.infer<typeof sentenceSetSchema>;
/** What the form holds while someone is typing. */
export type SentenceSetRow = Omit<SentenceSetData, "level"> & { level: string };

export const sentenceSetListSchema = z.array(sentenceSetSchema).min(1, "Add at least one set.").max(MAX_SETS_PER_UPLOAD, `Add at most ${MAX_SETS_PER_UPLOAD} sets at a time.`);
