import "server-only";
import { createHash } from "node:crypto";
import { checkQuestions } from "@/content/level-check";
import { DONT_KNOW, NO_SOUND, skillLabels, type CheckHistory, type CheckQuestion, type CheckResult, type CheckSkillName, type Level, type Mistake, type Picks } from "@/lib/level-check/types";

// How the level is found. Like the big placement tests, it goes up or down with the answers:
// everyone starts with six A2 questions. Four right answers open the next level, fewer end the climb.
// Someone who misses the A2 round gets the A1 round. The level is the highest round that was passed.
// Guessing passes a round about 4 times in 100.

const PASS = 4;
const CLIMB = ["A2", "B1", "B2", "C1"] as const;
type Tested = keyof typeof checkQuestions;

const idOf = (level: Tested, set: string, index: number) => `${level.toLowerCase()}-${set}-${index}`;

/** Always the same mixed order for the same question. */
function mix(id: string, options: string[]) {
  const rank = (option: string) => createHash("sha256").update(`${id}|${option}`).digest("hex");
  return [...options].sort((a, b) => rank(a).localeCompare(rank(b)));
}

function mark(level: Tested, set: "a" | "b", picks: Picks) {
  const rows = checkQuestions[level][set].map((question, index) => {
    const id = idOf(level, set, index);
    return { id, question, pick: picks[id] ?? DONT_KNOW };
  });
  const counted = rows.filter((row) => !(row.question.skill === "listening" && row.pick === NO_SOUND));
  const right = counted.filter((row) => row.pick === row.question.options[0]);
  return { counted, right, passed: right.length >= PASS };
}

/** The next round, or the result when the level is clear. */
export function nextStep({ set, rounds }: CheckHistory): { done: false; questions: CheckQuestion[] } | { done: true; result: CheckResult } {
  let level: Tested | null = "A2";
  let reached: Level = "Pre-A1";
  const counted: ReturnType<typeof mark>["counted"] = [];
  for (const picks of rounds) {
    if (!level) break;
    const round = mark(level, set, picks);
    counted.push(...round.counted);
    if (round.passed) reached = level;
    if (level === "A1") level = null;
    else if (round.passed) level = CLIMB[CLIMB.indexOf(level) + 1] ?? null;
    else level = level === "A2" ? "A1" : null;
  }
  if (level) {
    const now = level;
    const questions = checkQuestions[now][set].map(({ skill, ask, text, script, options }, index) => {
      const id = idOf(now, set, index);
      return { id, skill, ask, text, audio: script ? `/level-check/${now.toLowerCase()}-${set}.mp3` : undefined, options: mix(id, options) };
    });
    return { done: false, questions };
  }

  const isRight = (row: (typeof counted)[number]) => row.pick === row.question.options[0];
  const mistakes: Mistake[] = counted
    .filter((row) => !isRight(row))
    .map(({ id, question, pick }) => ({ id, skill: question.skill, ask: question.ask, text: question.text ?? question.script, yours: question.options.includes(pick) ? pick : "", answer: question.options[0], why: question.why }));
  const skills = (Object.keys(skillLabels) as CheckSkillName[]).map((skill) => {
    const rows = counted.filter((row) => row.question.skill === skill);
    return { skill, correct: rows.filter(isRight).length, total: rows.length };
  });
  return { done: true, result: { level: reached, correct: counted.filter(isRight).length, total: counted.length, skills, mistakes } };
}
