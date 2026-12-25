import type { Lesson, Mistake, PracticeSet, Question } from "@/lib/learning/types";

// Small helpers that keep the content files short and easy to read.

type Draft = Omit<Question, "id">;

/** Multiple choice. `right` is the position of the correct option, starting from 0. */
export const mcq = (prompt: string, options: string[], right: number, explain: string): Draft => ({ type: "mcq", prompt, options, answers: [options[right]], explain });
/** True / False / Not Given. */
export const tfng = (prompt: string, answer: "True" | "False" | "Not Given", explain: string): Draft => ({ type: "tfng", prompt, answers: [answer], explain });
/** Fill the gap. Separate accepted answers with "|". */
export const gap = (prompt: string, answers: string, explain: string): Draft => ({ type: "gap", prompt, answers: answers.split("|"), explain });

export const questions = (...list: Draft[]): Question[] => list.map((item, index) => ({ id: `q${index + 1}`, ...item }));
export const mistake = (wrong: string, right: string, whyBn: string): Mistake => ({ wrong, right, whyBn });

type LessonDraft = Pick<Lesson, "id" | "stepId" | "title" | "titleBn" | "minutes" | "body" | "bodyBn" | "mistakes" | "quiz"> & { order?: number; free?: boolean };
export const lesson = (draft: LessonDraft): Lesson => ({ order: 1, free: false, link: "", published: true, createdBy: null, ...draft, body: draft.body.trim(), bodyBn: draft.bodyBn.trim() });

type SetDraft = Pick<PracticeSet, "id" | "skill" | "title" | "focus" | "minutes" | "order" | "instructions" | "text" | "tipBn"> &
  Partial<Pick<PracticeSet, "questions" | "model" | "minWords" | "free" | "mockOnly" | "table">>;
export const set = (draft: SetDraft): PracticeSet => ({ questions: [], model: "", minWords: 0, free: false, mockOnly: false, published: true, createdBy: null, ...draft, text: draft.text.trim() });
