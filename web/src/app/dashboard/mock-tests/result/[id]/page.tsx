import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { Transcript } from "@/components/learning/speech-player";
import { Card, Heading, Page, Prose, Stats, formatDateTime } from "@/components/learning/ui";
import { teacherStudentIds } from "@/lib/db/classroom";
import { getMock, getMockAttempt, getMockSets } from "@/lib/db/learning";
import { requireRole } from "@/lib/learning/access";
import { estimateBand, gradeQuestions, percent } from "@/lib/learning/grading";
import { skillLabels } from "@/lib/learning/types";

export const metadata: Metadata = { title: "Mock test result", robots: { index: false, follow: false } };

export default async function MockResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole(["student", "teacher", "admin"], `/dashboard/mock-tests/result/${id}`);
  const attempt = await getMockAttempt(id);
  const allowed = attempt && (attempt.userId === user.id || user.role === "admin" || (user.role === "teacher" && (await teacherStudentIds(user.id)).includes(attempt.userId)));
  if (!attempt || !allowed) notFound();
  if (!attempt.finishedAt) {
    if (attempt.userId !== user.id) notFound();
    redirect(`/dashboard/mock-tests/take/${id}`);
  }
  const mock = await getMock(attempt.mockId);
  const sets = mock ? await getMockSets(mock) : [];
  const minutes = Math.max(1, Math.round((attempt.finishedAt.getTime() - attempt.startedAt.getTime()) / 60_000));

  return (
    <Page>
      <Heading title={attempt.title} text={`Finished ${formatDateTime(attempt.finishedAt)}`} back={user.role === "student" ? { href: "/dashboard/mock-tests", label: "Mock tests" } : { href: `/dashboard/students/${attempt.userId}`, label: "Student" }} />
      <Stats
        items={[
          ...attempt.scores.map((score) => {
            const band = estimateBand(score.skill, score.correct, score.total);
            return { label: skillLabels[score.skill], value: `${score.correct}/${score.total}`, hint: band ? `estimated band: ${band}` : `${percent(score.correct, score.total)}%` };
          }),
          { label: "Time from start to finish", value: `${minutes} min` },
        ]}
      />
      <p className="text-sm text-muted-foreground">
        Bands are estimates from a general marks table, not official IELTS scores. Our Reading passages are a little shorter than real ones, so your real score may be lower. Writing and Speaking are in{" "}
        <Link href="/dashboard/feedback" className="font-semibold text-primary hover:underline">Teacher feedback</Link>.
      </p>
      {sets.map((set) =>
        set.questions.length ? (
          <Card key={set.id} title={`${skillLabels[set.skill]}: ${set.title}`}>
            <ol className="space-y-3">
              {gradeQuestions(set.questions, attempt.answers[set.id] ?? {}).answers.map((answer, index) => (
                <li key={answer.id} className="flex gap-3 text-sm">
                  {answer.correct ? <CheckCircle2 aria-label="Correct" className="mt-0.5 size-5 shrink-0 text-success" /> : <XCircle aria-label="Wrong" className="mt-0.5 size-5 shrink-0 text-destructive" />}
                  <div>
                    <p className="font-medium">{set.questions[index].prompt}</p>
                    <p>Your answer: {answer.given || "empty"}{!answer.correct && <strong> · Correct: {answer.answer}</strong>}</p>
                    <p className="text-muted-foreground">{answer.explain}</p>
                  </div>
                </li>
              ))}
            </ol>
            {set.skill === "listening" && <div className="mt-5"><Transcript script={set.text} /></div>}
            {set.skill === "reading" && <details className="mt-5 rounded-2xl border border-border p-4"><summary className="cursor-pointer font-semibold">Read the passage again</summary><p className="mt-3 whitespace-pre-line leading-relaxed">{set.text}</p></details>}
          </Card>
        ) : set.model ? (
          <Card key={set.id} title={`${skillLabels[set.skill]}: ${set.title}`}><details><summary className="cursor-pointer font-semibold">Read a sample answer</summary><div className="mt-3"><Prose text={set.model} /></div></details></Card>
        ) : null,
      )}
    </Page>
  );
}
