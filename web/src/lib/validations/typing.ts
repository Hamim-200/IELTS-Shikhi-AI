import { z } from "zod";
import { normalizeTypingText } from "@/lib/games/typing/text";
import { TYPING_CATEGORIES, TYPING_LEVELS, type TypingExercise } from "@/lib/games/typing/types";

// Rules for the teacher's "typing exercise" form. The browser uses them for instant messages,
// and the server action checks them again before saving to MongoDB.

const text = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min, min <= 1 ? `${label} is required.` : `${label} needs at least ${min} characters.`)
    .max(max, `${label} can have at most ${max} characters.`);

const optional = (max: number) => z.string().trim().max(max, `Use at most ${max} characters.`);

/** Text boxes where each line is one item. */
const lines = (maxItems: number, maxLength: number) =>
  z
    .string()
    .max(maxItems * (maxLength + 2))
    .refine((value) => splitLines(value).length <= maxItems, `Use at most ${maxItems} lines.`)
    .refine((value) => splitLines(value).every((line) => line.length <= maxLength), `Each line can have at most ${maxLength} characters.`);

export function splitLines(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export const BLANK = "___";

export const exerciseFormSchema = z
  .object({
    title: text("Title", 3, 90),
    category: z.enum(TYPING_CATEGORIES, { message: "Choose a category." }),
    subcategory: optional(60),
    level: z.enum(TYPING_LEVELS, { message: "Choose a level." }),
    passage: text("Sample paragraph", 80, 2000),
    estimatedMinutes: z.number({ message: "Enter the minutes." }).int().min(1, "At least 1 minute.").max(60, "At most 60 minutes."),
    instructions: optional(400),
    objectivesText: lines(6, 160),
    grammarTipsText: lines(6, 240),
    vocabulary: z
      .array(
        z.object({
          word: text("Word", 1, 40),
          meaningEn: text("English meaning", 2, 160),
          meaningBn: optional(160),
          example: optional(200),
        }),
      )
      .min(3, "Add at least 3 words (Vocabulary Challenge needs them).")
      .max(20, "Use at most 20 words."),
    expressions: z
      .array(z.object({ phrase: text("Expression", 2, 120), meaningEn: optional(160), meaningBn: optional(160) }))
      .max(10, "Use at most 10 expressions."),
    completions: z
      .array(
        z.object({
          sentence: text("Sentence", 8, 200).refine((value) => value.split(BLANK).length === 2, `Put exactly one ${BLANK} where the missing word goes.`),
          answer: text("Answer", 1, 40),
          alternativesText: optional(120),
        }),
      )
      .max(15, "Use at most 15 sentences."),
    writingPrompt: optional(600),
    writingMinWords: z.number({ message: "Enter a number." }).int().min(20, "At least 20 words.").max(400, "At most 400 words."),
    writingHintsText: lines(5, 160),
    status: z.enum(["draft", "published"]),
  })
  .refine((value) => !value.writingPrompt || value.writingPrompt.length >= 20, {
    path: ["writingPrompt"],
    message: "Write at least 20 characters, or leave it empty.",
  });

export type ExerciseFormValues = z.infer<typeof exerciseFormSchema>;

export type ExerciseData = Pick<
  TypingExercise,
  | "title"
  | "category"
  | "subcategory"
  | "level"
  | "passage"
  | "estimatedMinutes"
  | "instructions"
  | "objectives"
  | "grammarTips"
  | "vocabulary"
  | "expressions"
  | "completions"
  | "writingTask"
  | "status"
>;

const orUndefined = (value: string) => value || undefined;

/** Turns the form values into what is saved in the database. */
export function toExerciseData(values: ExerciseFormValues): ExerciseData {
  return {
    title: values.title,
    category: values.category,
    subcategory: values.subcategory,
    level: values.level,
    passage: normalizeTypingText(values.passage),
    estimatedMinutes: values.estimatedMinutes,
    instructions: values.instructions,
    objectives: splitLines(values.objectivesText),
    grammarTips: splitLines(values.grammarTipsText),
    vocabulary: values.vocabulary.map((item) => ({
      word: normalizeTypingText(item.word),
      meaningEn: item.meaningEn,
      meaningBn: orUndefined(item.meaningBn),
      example: orUndefined(item.example),
    })),
    expressions: values.expressions.map((item) => ({
      phrase: item.phrase,
      meaningEn: orUndefined(item.meaningEn),
      meaningBn: orUndefined(item.meaningBn),
    })),
    completions: values.completions.map((item) => ({
      sentence: item.sentence,
      answer: item.answer,
      alternatives: item.alternativesText
        .split(",")
        .map((alt) => alt.trim())
        .filter(Boolean),
    })),
    writingTask: values.writingPrompt
      ? { prompt: values.writingPrompt, minWords: values.writingMinWords, hints: splitLines(values.writingHintsText) }
      : null,
    status: values.status,
  };
}

/** Fills the form from a saved exercise (for Edit). */
export function toFormValues(exercise?: ExerciseData): ExerciseFormValues {
  return {
    title: exercise?.title ?? "",
    category: exercise?.category ?? "Everyday English",
    subcategory: exercise?.subcategory ?? "",
    level: exercise?.level ?? "beginner",
    passage: exercise?.passage ?? "",
    estimatedMinutes: exercise?.estimatedMinutes ?? 5,
    instructions: exercise?.instructions ?? "",
    objectivesText: exercise?.objectives.join("\n") ?? "",
    grammarTipsText: exercise?.grammarTips.join("\n") ?? "",
    vocabulary: exercise?.vocabulary.map((item) => ({ word: item.word, meaningEn: item.meaningEn, meaningBn: item.meaningBn ?? "", example: item.example ?? "" })) ?? [
      { word: "", meaningEn: "", meaningBn: "", example: "" },
    ],
    expressions: exercise?.expressions.map((item) => ({ phrase: item.phrase, meaningEn: item.meaningEn ?? "", meaningBn: item.meaningBn ?? "" })) ?? [],
    completions: exercise?.completions.map((item) => ({ sentence: item.sentence, answer: item.answer, alternativesText: item.alternatives?.join(", ") ?? "" })) ?? [],
    writingPrompt: exercise?.writingTask?.prompt ?? "",
    writingMinWords: exercise?.writingTask?.minWords ?? 60,
    writingHintsText: exercise?.writingTask?.hints.join("\n") ?? "",
    status: exercise?.status ?? "published",
  };
}

// What the typing box sends when a round ends.
export const typingRoundSchema = z.object({
  exerciseId: z.string().regex(/^[a-f0-9]{24}$/),
  mode: z.enum(["read-type", "vocab", "speed", "daily", "mixed"]),
  typed: z.string().max(6000),
  durationMs: z.number().int().min(500).max(60 * 60_000),
  keystrokes: z.number().int().min(0).max(50_000),
  errorKeystrokes: z.number().int().min(0).max(50_000),
  troubleWords: z.array(z.number().int().min(0).max(5000)).max(2000),
  /** Mixed Practice only: rebuilds the same random text on the server. */
  seed: z.number().int().min(0).max(2 ** 32).optional(),
});

export const completionRoundSchema = z.object({
  exerciseId: z.string().regex(/^[a-f0-9]{24}$/),
  answers: z.array(z.string().max(80)).max(15),
});

export const writingSchema = z.object({
  exerciseId: z.string().regex(/^[a-f0-9]{24}$/),
  text: z.string().trim().min(20, "Write at least a few sentences first.").max(4000, "Keep it under 4,000 characters."),
  explainInBangla: z.boolean(),
});
