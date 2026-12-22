import Link from "next/link";
import { Bar, Card, Stats, Tag, formatDate } from "@/components/learning/ui";
import { listMySubmissions } from "@/lib/db/classroom";
import { getLearning, listAttempts, listLessons, listMockAttempts } from "@/lib/db/learning";
import { estimateBand, percent } from "@/lib/learning/grading";
import { SKILLS, skillLabels } from "@/lib/learning/types";

/** One student's results. The student, their teacher and the admin see the same report. */
export async function StudentReport({ userId, workHref }: { userId: string; workHref: string }) {
  const [lessons, learning, attempts, mocks, work] = await Promise.all([listLessons(), getLearning(userId), listAttempts(userId), listMockAttempts(userId), listMySubmissions(userId)]);
  const done = new Set(learning.lessons.map((item) => item.id));
  const finished = lessons.filter((lesson) => done.has(lesson.id)).length;
  const skills = SKILLS.flatMap((skill) => {
    const list = attempts.filter((item) => item.skill === skill).slice(0, 10);
    if (!list.length) return [];
    return [{ skill, count: list.length, score: percent(list.reduce((sum, item) => sum + item.correct, 0), list.reduce((sum, item) => sum + item.total, 0)) }];
  });

  return (
    <div className="space-y-6">
      <Stats
        items={[
          { label: "Lessons finished", value: finished, hint: `of ${lessons.length}` },
          { label: "Practice sets taken", value: attempts.length },
          { label: "Mock tests", value: mocks.length },
          { label: "Words learned", value: Object.values(learning.vocab).filter((word) => word.box >= 3).length },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Course progress">
          {(["basic", "ielts"] as const).map((track) => {
            const list = lessons.filter((lesson) => lesson.stepId.startsWith(track));
            const value = percent(list.filter((lesson) => done.has(lesson.id)).length, list.length);
            return <div key={track} className="mb-4 last:mb-0"><p className="mb-1.5 flex justify-between text-sm font-medium"><span>{track === "basic" ? "Basic English" : "Path to IELTS"}</span><span className="tabular-nums">{value}%</span></p><Bar value={value} label={`${track} progress`} /></div>;
          })}
        </Card>
        <Card title="Average score by skill">
          {skills.length === 0 ? <p className="text-muted-foreground">Scores appear after the first practice set.</p> : skills.map((item) => (
            <div key={item.skill} className="mb-4 last:mb-0"><p className="mb-1.5 flex justify-between text-sm font-medium"><span>{skillLabels[item.skill]} <span className="text-muted-foreground">(last {item.count})</span></span><span className="tabular-nums">{item.score}%</span></p><Bar value={item.score} label={`${skillLabels[item.skill]} average`} /></div>
          ))}
        </Card>
        <Card title="Recent practice">
          {attempts.length === 0 ? <p className="text-muted-foreground">Nothing yet.</p> : <ul className="divide-y divide-border text-sm">{attempts.slice(0, 8).map((item) => <li key={item._id} className="flex justify-between gap-3 py-2"><span>{item.title}</span><span className="shrink-0 tabular-nums text-muted-foreground">{item.correct}/{item.total} · {formatDate(item.createdAt)}</span></li>)}</ul>}
        </Card>
        <Card title="Mock tests">
          {mocks.length === 0 ? <p className="text-muted-foreground">No finished tests yet.</p> : <ul className="divide-y divide-border text-sm">{mocks.slice(0, 8).map((item) => <li key={item._id} className="py-2"><Link href={`/dashboard/mock-tests/result/${item._id}`} className="font-medium text-primary hover:underline">{item.title}</Link><p className="text-muted-foreground">{item.scores.map((score) => { const band = estimateBand(score.skill, score.correct, score.total); return `${skillLabels[score.skill]} ${score.correct}/${score.total}${band ? ` (estimated band: ${band})` : ""}`; }).join(" · ")}</p></li>)}</ul>}
        </Card>
      </div>
      <Card title="Writing and speaking">
        {work.length === 0 ? <p className="text-muted-foreground">No submissions yet.</p> : <ul className="divide-y divide-border text-sm">{work.slice(0, 10).map((item) => <li key={item._id} className="flex items-center justify-between gap-3 py-2"><Link href={`${workHref}/${item._id}`} className="font-medium text-primary hover:underline">{item.title}</Link><Tag tone={item.status === "reviewed" ? "green" : "amber"}>{item.status === "reviewed" ? "Reviewed" : "Waiting"}</Tag></li>)}</ul>}
      </Card>
    </div>
  );
}
