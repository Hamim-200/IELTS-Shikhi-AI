import "server-only";
import { db } from "@/lib/db/mongodb";
import { SKILLS, type Skill } from "@/lib/learning/types";

// Numbers for the admin's Analytics page and dashboard home.

const DAY = 86_400_000;
const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" });
const labelFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" });

export async function getAnalytics(days = 14) {
  const now = Date.now();
  const since = new Date(now - days * DAY);
  const recent = { createdAt: { $gte: since } };
  const [users, attempts, submissions, mocks, students, teachers, waiting] = await Promise.all([
    db.collection("user").find({ ...recent, role: { $in: ["student", "teacher"] } }, { projection: { createdAt: 1 } }).limit(5000).toArray(),
    db.collection("practice_attempts").find(recent, { projection: { createdAt: 1, userId: 1, skill: 1, correct: 1, total: 1, title: 1 } }).limit(20_000).toArray(),
    db.collection("submissions").find(recent, { projection: { createdAt: 1, userId: 1 } }).limit(5000).toArray(),
    db.collection("mock_attempts").find({ finishedAt: { $gte: since } }, { projection: { finishedAt: 1, userId: 1 } }).limit(5000).toArray(),
    db.collection("user").countDocuments({ role: "student", status: "approved" }),
    db.collection("user").countDocuments({ role: "teacher", status: "approved" }),
    db.collection("submissions").countDocuments({ status: "waiting" }),
  ]);

  const list = Array.from({ length: days }, (_, index) => {
    const date = new Date(now - (days - 1 - index) * DAY);
    return { key: dayFormat.format(date), label: labelFormat.format(date), signups: 0, practice: 0 };
  });
  const byDay = new Map(list.map((day) => [day.key, day]));
  const add = (date: Date, field: "signups" | "practice") => {
    const day = byDay.get(dayFormat.format(date));
    if (day) day[field]++;
  };
  users.forEach((doc) => add(doc.createdAt, "signups"));
  [...attempts, ...submissions].forEach((doc) => add(doc.createdAt, "practice"));
  mocks.forEach((doc) => add(doc.finishedAt, "practice"));

  const skills = SKILLS.map((skill: Skill) => {
    const own = attempts.filter((doc) => doc.skill === skill);
    const total = own.reduce((sum, doc) => sum + doc.total, 0);
    return { skill, count: own.length, score: total ? Math.round((own.reduce((sum, doc) => sum + doc.correct, 0) / total) * 100) : 0 };
  }).filter((item) => item.count > 0);

  const popular = new Map<string, number>();
  attempts.forEach((doc) => popular.set(doc.title, (popular.get(doc.title) ?? 0) + 1));

  return {
    days: list,
    skills,
    students,
    teachers,
    waiting,
    active: new Set([...attempts, ...submissions, ...mocks].map((doc) => String(doc.userId))).size,
    popular: [...popular].sort((a, b) => b[1] - a[1]).slice(0, 5),
  };
}
