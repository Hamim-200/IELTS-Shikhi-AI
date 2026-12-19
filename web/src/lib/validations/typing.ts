import { z } from "zod";
import { normalizeTypingText } from "@/lib/games/typing/text";
import type { TypingExercise } from "@/lib/games/typing/types";

// Rules for the teacher's passage form and the game actions.
// The browser uses them for instant messages; the server checks them again.

export function splitLines(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export const exerciseFormSchema = z.object({
  title: z.string().trim().min(3, "Title needs at least 3 characters.").max(90, "Title can have at most 90 characters."),
  passage: z
    .string()
    .trim()
    .min(80, "The paragraph needs at least 80 characters.")
    .max(2000, "The paragraph can have at most 2,000 characters."),
  passageBn: z.string().trim().max(4000, "The Bangla meaning can have at most 4,000 characters."),
  keyWords: z
    .array(
      z
        .object({
          word: z.string().trim().max(40, "A word can have at most 40 characters."),
          meaningBn: z.string().trim().max(120, "A meaning can have at most 120 characters."),
        })
        // Empty rows are fine (they are skipped). A half-filled row is not.
        .refine((item) => !item.word === !item.meaningBn, { message: "Write both the word and its Bangla meaning.", path: ["meaningBn"] }),
    )
    .max(15, "Use at most 15 key words."),
  questionsText: z
    .string()
    .max(1200)
    .refine((value) => splitLines(value).length <= 8, "Use at most 8 questions.")
    .refine((value) => splitLines(value).every((line) => line.length <= 140), "Each question can have at most 140 characters."),
});

export type ExerciseFormValues = z.infer<typeof exerciseFormSchema>;
export type ExerciseData = Pick<TypingExercise, "title" | "passage" | "passageBn" | "keyWords" | "questions">;

/** Form values → what is saved in MongoDB. */
export function toExerciseData(values: ExerciseFormValues): ExerciseData {
  return {
    title: values.title,
    passage: normalizeTypingText(values.passage),
    passageBn: values.passageBn,
    keyWords: values.keyWords.filter((item) => item.word).map((item) => ({ word: item.word, meaningBn: item.meaningBn })),
    questions: splitLines(values.questionsText),
  };
}

/** A saved passage → form values (for Edit). */
export function toFormValues(exercise?: ExerciseData): ExerciseFormValues {
  return {
    title: exercise?.title ?? "",
    passage: exercise?.passage ?? "",
    passageBn: exercise?.passageBn ?? "",
    keyWords: exercise?.keyWords.length ? exercise.keyWords.map((item) => ({ ...item })) : [0, 1, 2].map(() => ({ word: "", meaningBn: "" })),
    questionsText: exercise?.questions.join("\n") ?? "",
  };
}

const id = z.string().regex(/^[a-f0-9]{24}$/);

// What the typing box sends when a round ends.
export const typingRoundSchema = z.object({
  exerciseId: id,
  mode: z.enum(["read-type", "daily"]),
  typed: z.string().max(6000),
  durationMs: z.number().int().min(500).max(60 * 60_000),
  keystrokes: z.number().int().min(0).max(50_000),
  errorKeystrokes: z.number().int().min(0).max(50_000),
  troubleWords: z.array(z.number().int().min(0).max(5000)).max(2000),
});

export const writingSchema = z.object({
  exerciseId: id,
  text: z.string().trim().min(20, "Write at least a few sentences first.").max(4000, "Keep it under 4,000 characters."),
});
