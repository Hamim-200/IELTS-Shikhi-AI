import { TFNG, type Graded, type PracticeSet, type PublicQuestion, type PublicSet, type Question } from "@/lib/learning/types";

/** Capital letters, extra spaces and end punctuation don't matter. Spelling does, as in the real test. */
export function normalizeAnswer(value: string) {
  return value
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/(\d),(?=\d{3})/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.,;:!?]+$/, "");
}

export function gradeQuestions(questions: Question[], given: Record<string, string>): Graded {
  const answers = questions.map((question) => {
    const value = String(given[question.id] ?? "").slice(0, 300);
    const correct = value.trim() !== "" && question.answers.some((answer) => normalizeAnswer(answer) === normalizeAnswer(value));
    return { id: question.id, given: value, correct, answer: question.answers.join(" / "), explain: question.explain };
  });
  return { correct: answers.filter((item) => item.correct).length, total: questions.length, answers };
}

export function toPublicQuestion({ id, type, prompt, options }: Question): PublicQuestion {
  return { id, type, prompt, options: type === "tfng" ? TFNG : options };
}

/** Removes the answers before a set goes to the browser. */
export function toPublicSet(set: PracticeSet): PublicSet {
  const { questions, model: _model, ...rest } = set;
  void _model;
  return { ...rest, questions: questions.map(toPublicQuestion) };
}

export function countWords(text: string) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export function percent(correct: number, total: number) {
  return total ? Math.round((correct / total) * 100) : 0;
}

// Approximate marks → band tables. The real tables change slightly between test versions,
// so results are always shown as an estimate, never as an official score.
const LISTENING: [number, number][] = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4]];
const READING: [number, number][] = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4]];

/** An estimated band, only for a full 40-question section. */
export function estimateBand(skill: string, correct: number, total: number): string | null {
  if (total !== 40 || (skill !== "listening" && skill !== "reading")) return null;
  const row = (skill === "listening" ? LISTENING : READING).find(([marks]) => correct >= marks);
  return row ? row[1].toFixed(1) : "below 4.0";
}
