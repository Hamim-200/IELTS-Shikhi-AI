import { z } from "zod";

// One word of the day, as the admin types it.

const line = (max: number, empty: string) => z.string().trim().min(1, empty).max(max, `Please keep it under ${max} characters.`).transform((text) => text.replace(/\s+/g, " "));

export const dailyWordSchema = z.object({
  word: line(40, "Please write the English word.").pipe(z.string().toLowerCase().regex(/^[a-z][a-z' -]*$/, "The word can only have English letters.")),
  meaningBn: line(100, "Please write the Bangla meaning.").refine((text) => /[\u0980-\u09ff]/.test(text), "Please write the meaning in Bangla letters."),
  example: line(200, "Please write a sentence with the word."),
});

export type DailyWordInput = z.infer<typeof dailyWordSchema>;
