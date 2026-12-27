import "server-only";
import { getStep } from "@/content/learning/steps";
import { topics } from "@/content/learning/vocabulary";
import { outlineTracks } from "@/content/outline";
import { labelsFor } from "@/lib/ai/teacher";
import { ACCOUNT_STATUSES, type AccountStatus } from "@/lib/auth/roles";
import { getAnalytics } from "@/lib/db/analytics";
import { canReview, getSubmission, listCourses, listEvents, listFeedbackBy, listMembers, listMySubmissions, listSubmissionsFor, teacherStudentIds, type Submission } from "@/lib/db/classroom";
import { getLearning, getLesson, getMock, getMockAttempt, getMockSets, getSet, listAttempts, listLessons, listMockAttempts, listMocks, listSets, type Attempt, type SectionScore } from "@/lib/db/learning";
import { currentSet, matchProgress } from "@/lib/db/match-sets";
import { listActivePlans } from "@/lib/db/payments";
import { getPeople, getSettings, listReviews, listTickets } from "@/lib/db/platform";
import { buildProgress, currentBuild } from "@/lib/db/sentence-builds";
import { listPassages } from "@/lib/db/typing-exercises";
import { getProgressView, recentActivity, weeklyLeaderboard } from "@/lib/db/typing-progress";
import { countUsersByStatus, listUsersByStatus } from "@/lib/db/users";
import { currentLesson, wordProgress } from "@/lib/db/word-lessons";
import { BADGES } from "@/lib/games/typing/rewards";
import { buildPath } from "@/lib/games/typing/path";
import { dayKey, hashString, seededRandom } from "@/lib/games/typing/text";
import { WORD_LEVELS, type WordLevel } from "@/lib/games/word-guess/types";
import { canOpenLesson, canOpenMock, canOpenSet, getAccess } from "@/lib/learning/access";
import { estimateBand, gradeQuestions, percent, toPublicQuestion } from "@/lib/learning/grading";
import { SKILLS, type Lesson, type MockExam, type PracticeSet } from "@/lib/learning/types";
import { everyone, type MobileUser, type Role } from "@/lib/mobile/http";

// The data for each screen of the mobile app. It comes from the same functions as the website's pages,
// so both always show the same thing. Answers never leave the server before the student submits.
// The app's copy of these shapes is mobile/src/lib/types.ts: change both together.

type Load = (user: MobileUser, id: string, search: URLSearchParams) => Promise<unknown>;
/** Returns null when something doesn't exist or isn't theirs. */
type Screen = { roles: Role[]; load: Load };

const average = (list: Pick<Attempt, "correct" | "total">[]) => {
  const total = list.reduce((sum, item) => sum + item.total, 0);
  return total ? percent(list.reduce((sum, item) => sum + item.correct, 0), total) : null;
};
const isTrack = (lesson: Pick<Lesson, "stepId">, track: string) => lesson.stepId.startsWith(track);

// ---------- Learning ----------

async function lessonCards(user: MobileUser) {
  const [lessons, learning, access] = await Promise.all([listLessons(), getLearning(user.id), getAccess(user)]);
  const done = new Map(learning.lessons.map((item) => [item.id, item]));
  const card = (lesson: Lesson) => ({
    id: lesson.id, title: lesson.title, titleBn: lesson.titleBn, minutes: lesson.minutes, free: lesson.free, stepId: lesson.stepId,
    locked: !canOpenLesson(access, lesson),
    done: done.has(lesson.id),
    score: done.get(lesson.id)?.score ?? null,
  });
  // Carry on with the track the student used last.
  const last = [...learning.lessons].sort((a, b) => b.at.getTime() - a.at.getTime())[0];
  const track = last && lessons.find((lesson) => lesson.id === last.id)?.stepId.startsWith("ielts") ? ("ielts" as const) : ("basic" as const);
  return { cards: lessons.map(card), track };
}

const path: Load = async (user) => {
  const { cards, track } = await lessonCards(user);
  return {
    track,
    tracks: outlineTracks.map((item) => ({
      id: item.id,
      label: item.shortLabel,
      phases: item.phases.map((phase) => ({
        id: phase.id,
        label: phase.label,
        title: phase.title,
        steps: phase.steps.map(({ id, label, title, summary }) => ({ id, label, title, summary, lessons: cards.filter((card) => card.stepId === id) })),
      })),
    })),
  };
};

const lesson: Load = async (user, id) => {
  const item = await getLesson(id);
  if (!item || (user.role === "student" && !item.published)) return null;
  if (!canOpenLesson(await getAccess(user), item)) return { locked: true, title: item.title };
  const { title, titleBn, minutes, body, bodyBn, mistakes, link, quiz } = item;
  const all = await listLessons();
  const next = all[all.findIndex((entry) => entry.id === id) + 1];
  return {
    locked: false,
    lesson: { id, title, titleBn, minutes, body, bodyBn, mistakes, link, quiz: quiz.map(toPublicQuestion) },
    next: user.role === "student" && next ? { id: next.id, title: next.title } : null,
  };
};

/** An estimated band, only for a full 40-question section. */
const bands = (scores: SectionScore[]) => scores.map((score) => ({ ...score, band: estimateBand(score.skill, score.correct, score.total) }));
/** A practice set without its answers and its sample answer. */
const publicSet = ({ id, skill, title, focus, minutes, instructions, text, table, tipBn, minWords, questions }: PracticeSet) => ({
  id, skill, title, focus, minutes, instructions, text, table, tipBn, minWords, questions: questions.map(toPublicQuestion),
});

const practiceList: Load = async (user) => {
  const [sets, attempts, access] = await Promise.all([listSets(), listAttempts(user.id), getAccess(user)]);
  const best = new Map<string, number>();
  for (const item of attempts) if (item.total) best.set(item.setId, Math.max(best.get(item.setId) ?? 0, percent(item.correct, item.total)));
  return {
    sets: sets.map((set) => ({
      id: set.id, skill: set.skill, title: set.title, focus: set.focus, minutes: set.minutes, free: set.free,
      questions: set.questions.length,
      locked: !canOpenSet(access, set),
      best: best.get(set.id) ?? null,
    })),
  };
};
const practice: Load = async (user, id) => {
  const set = await getSet(id);
  if (!set || (user.role === "student" && (!set.published || set.mockOnly))) return null;
  return canOpenSet(await getAccess(user), set) ? { locked: false, set: publicSet(set) } : { locked: true, title: set.title };
};

async function mockCard(mock: MockExam, locked: boolean) {
  const sets = await getMockSets(mock);
  const parts = SKILLS.flatMap((skill) => {
    const own = sets.filter((set) => set.skill === skill);
    return own.length ? [{ skill, sets: own.length, minutes: own.reduce((sum, set) => sum + set.minutes, 0) }] : [];
  });
  return { id: mock.id, title: mock.title, description: mock.description, free: mock.free, opensAt: mock.opensAt, locked, parts, minutes: parts.reduce((sum, part) => sum + part.minutes, 0) };
}
const mocks: Load = async (user) => {
  const [list, results, access] = await Promise.all([listMocks(), listMockAttempts(user.id), getAccess(user)]);
  return {
    mocks: await Promise.all(list.map((mock) => mockCard(mock, !canOpenMock(access, mock)))),
    results: results.map(({ _id, title, finishedAt, scores }) => ({ id: _id, title, finishedAt, scores: bands(scores) })),
  };
};
const mock: Load = async (user, id) => {
  const attempt = await getMockAttempt(id);
  if (!attempt || attempt.userId !== user.id) return null;
  const exam = await getMock(attempt.mockId);
  const sets = exam ? await getMockSets(exam) : [];
  return {
    id, title: attempt.title, startedAt: attempt.startedAt, finishedAt: attempt.finishedAt, scores: bands(attempt.scores),
    sets: sets.map(publicSet),
    // The right answers are only sent after the test.
    review: attempt.finishedAt ? Object.fromEntries(sets.filter((set) => set.questions.length).map((set) => [set.id, gradeQuestions(set.questions, attempt.answers[set.id] ?? {}).answers])) : {},
  };
};

const vocabulary: Load = async (user) => {
  const { vocab } = await getLearning(user.id);
  const now = new Date();
  return {
    decks: topics.map((deck) => ({
      id: deck.id,
      title: deck.title,
      titleBn: deck.titleBn,
      words: deck.words.map(({ id, word, type, bn, meaning, example }) => ({ id, word, type, meaningBn: bn, meaning, example, box: vocab[id]?.box ?? null, due: !vocab[id] || vocab[id].due <= now })),
    })),
  };
};

const rewards: Load = async (user) => {
  const [view, leaders] = await Promise.all([getProgressView(user.id), weeklyLeaderboard(10)]);
  const earned = new Set(view.badges.map((badge) => badge.id));
  return {
    xp: view.xp, weekXp: view.weekXp, level: view.level, streak: view.streak, missions: view.missions, weekly: view.weekly,
    badges: BADGES.map(({ id, title, description }) => ({ id, title, description, earned: earned.has(id) })),
    leaders: leaders.map(({ rank, name, xp, userId }) => ({ rank, name, xp, me: userId === user.id })),
  };
};

const typing: Load = async (user) => {
  const [passages, view, recent] = await Promise.all([listPassages(), getProgressView(user.id), recentActivity(user.id, 30)]);
  const titles = new Map(passages.map((item) => [item.id, item.title]));
  // The same Daily Challenge as on the website (games/typing-speed-test/daily/page.tsx).
  let daily = Math.floor(seededRandom(hashString(`${user.id}:${view.counts.dailies}`))() * passages.length);
  const finishedDailies = recent.filter((item) => item.mode === "daily" && item.completed);
  if (passages.length > 1 && passages[daily].id === finishedDailies[0]?.exerciseId) daily = (daily + 1) % passages.length;
  return {
    xp: view.xp,
    streak: view.streak,
    level: view.level.level,
    bestWpm: view.counts.bestWpm,
    dailyId: passages[daily]?.id ?? null,
    doubleXp: !finishedDailies.some((item) => item.xp > 0 && dayKey(item.createdAt) === dayKey()),
    // Teachers and the admin may try every passage.
    passages: buildPath(passages, view.finished).map(({ exercise, state }) => ({
      id: exercise.id, title: exercise.title, passage: exercise.passage, passageBn: exercise.passageBn, keyWords: exercise.keyWords, questions: exercise.questions,
      state: state === "locked" && user.role !== "student" ? "open" : state,
    })),
    recent: recent.slice(0, 8).map((item) => ({ title: item.exerciseTitle ?? titles.get(item.exerciseId ?? "") ?? "Passage", wpm: item.wpm, accuracy: item.accuracy, at: item.createdAt })),
  };
};

/** A game with levels: without an id its start page (levels and collection), with a level like "A1" the open round. */
function levelGame(start: (userId: string) => Promise<object>, play: (userId: string, level: WordLevel) => Promise<object | null>): Load {
  return async (user, id) => {
    if (id) {
      const level = WORD_LEVELS.find((item) => item === id);
      const round = level ? await play(user.id, level) : null;
      return round && { round };
    }
    const [{ xp, streak, level }, own] = await Promise.all([getProgressView(user.id), start(user.id)]);
    return { xp, streak, level: level.level, ...own };
  };
}

const wordGuessStart = async (userId: string) => {
  const { flights, levels } = await wordProgress(userId);
  return { flights, levels: levels.map(({ learned, ...level }) => ({ ...level, done: learned })) };
};

const progress: Load = async (user) => {
  const [{ cards }, attempts] = await Promise.all([lessonCards(user), listAttempts(user.id)]);
  return {
    tracks: outlineTracks.map((track) => {
      const own = cards.filter((card) => isTrack(card, track.id));
      return { id: track.id, label: track.shortLabel, done: own.filter((card) => card.done).length, total: own.length };
    }),
    skills: SKILLS.flatMap((skill) => {
      const own = attempts.filter((item) => item.skill === skill);
      const value = average(own);
      return value === null ? [] : [{ skill, percent: value, sets: own.length }];
    }),
    recent: attempts.slice(0, 10).map(({ title, skill, correct, total, createdAt }) => ({ title, skill, correct, total, at: createdAt })),
  };
};

// ---------- Classes and written work ----------

async function events(user: MobileUser, upcoming?: number) {
  const courses = await listCourses(user);
  const titles = new Map(courses.map((course) => [course._id, course.title]));
  const list = await listEvents([...titles.keys()], upcoming ? { upcoming: true, limit: upcoming } : {});
  return { courses, items: list.map(({ _id, title, kind, at, note, courseId }) => ({ id: _id, title, kind, at, note, course: titles.get(courseId) ?? "" })) };
}
const schedule: Load = async (user) => {
  const { courses, items } = await events(user);
  return { items, courses: courses.map((course) => ({ id: course._id, title: course.title, description: course.description, track: course.track, active: course.active, students: course.studentIds.length })) };
};

async function workRows(list: Submission[]) {
  const people = await getPeople([...new Set(list.map((item) => item.userId))]);
  return list.map(({ _id, title, skill, status, userId, createdAt }) => ({ id: _id, title, skill, status, student: people.get(userId)?.name ?? "Student", at: createdAt }));
}
const work: Load = async (user, id) => {
  const item = await getSubmission(id);
  if (!item || (item.userId !== user.id && !(await canReview(user, item)))) return null;
  const [row] = await workRows([item]);
  const { task, text, words, hasAudio, aiReview, feedback } = item;
  return {
    work: {
      ...row, task, text, words, hasAudio, aiReview,
      labels: labelsFor(item.skill),
      feedback: feedback && { scores: feedback.scores, comment: feedback.comment, teacherName: feedback.teacherName, at: feedback.at },
    },
  };
};
const submissions: Load = async (user) => {
  const [waiting, reviewed] = await Promise.all([listSubmissionsFor(user, "waiting"), listSubmissionsFor(user, "reviewed")]);
  return { waiting: await workRows(waiting), reviewed: await workRows(reviewed.slice(0, 50)) };
};
const students: Load = async (user) => {
  const list = (await listMembers("student", { ids: await teacherStudentIds(user.id) })).slice(0, 100);
  return {
    students: await Promise.all(
      list.map(async ({ id, name, image }) => {
        const [learning, attempts, tests] = await Promise.all([getLearning(id), listAttempts(id), listMockAttempts(id)]);
        return { id, name, image, lessonsDone: learning.lessons.length, practiceAverage: average(attempts), mocks: tests.length };
      }),
    ),
  };
};

// ---------- Home ----------

async function studentHome(user: MobileUser) {
  const [{ cards, track }, attempts, sent, view, { items }] = await Promise.all([lessonCards(user), listAttempts(user.id), listMySubmissions(user.id), getProgressView(user.id), events(user, 3)]);
  const own = cards.filter((card) => isTrack(card, track));
  const open = (card: (typeof cards)[number]) => !card.done && !card.locked;
  const next = own.find(open) ?? cards.find(open);
  return {
    role: "student",
    next: next ? { ...next, stepLabel: getStep(next.stepId)?.label ?? "" } : null,
    track,
    trackPercent: percent(own.filter((card) => card.done).length, own.length),
    lessonsDone: cards.filter((card) => card.done).length,
    lessonsTotal: cards.length,
    practiceAverage: average(attempts),
    practiceCount: attempts.length,
    reviewed: sent.filter((item) => item.status === "reviewed").length,
    waiting: sent.filter((item) => item.status === "waiting").length,
    xp: view.xp, level: view.level, streak: view.streak, missions: view.missions,
    upcoming: items,
  };
}
async function teacherHome(user: MobileUser) {
  const [waiting, ids, { courses, items }] = await Promise.all([listSubmissionsFor(user, "waiting"), teacherStudentIds(user.id), events(user, 4)]);
  return { role: "teacher", waiting: await workRows(waiting.slice(0, 5)), waitingCount: waiting.length, students: ids.length, courses: courses.filter((course) => course.active).length, upcoming: items };
}
async function adminHome() {
  const [data, plans, tickets, { pending }] = await Promise.all([getAnalytics(), listActivePlans(), listTickets(), countUsersByStatus()]);
  return { role: "admin", pending, students: data.students, teachers: data.teachers, active: data.active, plans: plans.length, waiting: data.waiting, openTickets: tickets.filter((ticket) => ticket.open).length };
}

// ---------- The admin's lists ----------

const approvals: Load = async (_user, _id, search) => {
  const status = ACCOUNT_STATUSES.find((item) => item === search.get("status")) ?? ("pending" satisfies AccountStatus);
  const [people, counts] = await Promise.all([listUsersByStatus(status), countUsersByStatus()]);
  return { status, counts, people: people.map(({ createdAt, phone, institution, ...person }) => ({ ...person, phone: phone ?? "", institution: institution ?? "", at: createdAt })) };
};
const people: Load = async () => {
  const lists = await Promise.all((["student", "teacher"] as const).map(async (role) => (await listMembers(role)).map(({ createdAt, ...person }) => ({ ...person, role, at: createdAt }))));
  return { people: lists.flat() };
};

export async function ticketRows(userId?: string) {
  const list = await listTickets(userId);
  return list.map(({ _id, subject, message, reply, open, name, createdAt }) => ({ id: _id, subject, message, reply, open, name, at: createdAt }));
}
export async function contact() {
  const { supportEmail, supportPhone } = await getSettings();
  return { email: supportEmail, phone: supportPhone };
}

/** GET /api/mobile/<name>/<id> for approved accounts. "/me" and "/help" are in the route: waiting accounts need them too. */
export const screens: Record<string, Screen> = {
  home: { roles: everyone, load: (user) => (user.role === "admin" ? adminHome() : user.role === "teacher" ? teacherHome(user) : studentHome(user)) },
  path: { roles: ["student"], load: path },
  lesson: { roles: everyone, load: lesson },
  practice: { roles: everyone, load: (user, id, search) => (id ? practice : practiceList)(user, id, search) },
  mocks: { roles: ["student"], load: mocks },
  mock: { roles: ["student"], load: mock },
  vocabulary: { roles: ["student"], load: vocabulary },
  rewards: { roles: everyone, load: rewards },
  typing: { roles: everyone, load: typing },
  "word-guess": { roles: everyone, load: levelGame(wordGuessStart, currentLesson) },
  "vocabulary-match": { roles: everyone, load: levelGame(matchProgress, currentSet) },
  "sentence-builder": { roles: everyone, load: levelGame(buildProgress, currentBuild) },
  progress: { roles: ["student"], load: progress },
  feedback: { roles: ["student"], load: async (user) => ({ work: await workRows(await listMySubmissions(user.id)) }) },
  work: { roles: everyone, load: work },
  schedule: { roles: ["student", "teacher"], load: schedule },
  submissions: { roles: ["teacher"], load: submissions },
  students: { roles: ["teacher"], load: students },
  "given-feedback": { roles: ["teacher"], load: async (user) => ({ work: await workRows(await listFeedbackBy(user.id)) }) },
  approvals: { roles: ["admin"], load: approvals },
  people: { roles: ["admin"], load: people },
  tickets: { roles: ["admin"], load: async () => ({ tickets: await ticketRows() }) },
  reviews: { roles: ["admin"], load: async () => ({ reviews: (await listReviews()).sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending")).map(({ _id, name, goal, rating, text, status }) => ({ id: _id, name, goal, rating, text, status })) }) },
};
