import type { Metadata } from "next";
import Link from "next/link";
import { StartMock } from "@/components/learning/start-mock";
import { Card, Empty, Heading, Page, Tag, formatDateTime } from "@/components/learning/ui";
import { listMockAttempts, listMocks } from "@/lib/db/learning";
import { canOpenMock, getAccess, requireRole } from "@/lib/learning/access";
import { estimateBand } from "@/lib/learning/grading";
import { skillLabels } from "@/lib/learning/types";

export const metadata: Metadata = { title: "Mock tests", robots: { index: false, follow: false } };

export default async function MockTestsPage() {
  const user = await requireRole(["student"], "/dashboard/mock-tests");
  const [mocks, attempts, access] = await Promise.all([listMocks(), listMockAttempts(user.id), getAccess(user)]);
  const now = new Date();
  return (
    <Page>
      <Heading title="Practise under exam timing" text="Take each section without a break. Listening and Reading are marked straight away. Writing and Speaking go to a teacher." />
      {mocks.length === 0 && <Empty>No mock tests yet.</Empty>}
      <ul className="grid gap-4 lg:grid-cols-2">
        {mocks.map((mock) => {
          const waiting = mock.opensAt && mock.opensAt > now;
          return (
            <li key={mock.id} className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-soft">
              <div className="flex items-start justify-between gap-3"><h2 className="font-heading text-lg font-bold">{mock.title}</h2>{mock.free && <Tag tone="blue">Free</Tag>}</div>
              <p className="mt-1 text-muted-foreground">{mock.description}</p>
              <div className="mt-auto pt-5">
                {waiting ? <Tag tone="amber">Opens {formatDateTime(mock.opensAt!)}</Tag> : canOpenMock(access, mock) ? <StartMock mockId={mock.id} /> : <Link href="/pricing" className="font-semibold text-primary hover:underline">Open with a plan</Link>}
              </div>
            </li>
          );
        })}
      </ul>
      <Card title="Your results">
        {attempts.length === 0 ? (
          <p className="text-muted-foreground">Your results appear here after your first test.</p>
        ) : (
          <ul className="divide-y divide-border">
            {attempts.map((attempt) => (
              <li key={attempt._id}>
                <Link href={`/dashboard/mock-tests/result/${attempt._id}`} className="flex flex-wrap items-center gap-x-6 gap-y-1 py-3 hover:text-primary">
                  <span className="flex-1 font-medium">{attempt.title}</span>
                  {attempt.scores.map((score) => <span key={score.skill} className="text-sm tabular-nums">{skillLabels[score.skill]} {score.correct}/{score.total}{estimateBand(score.skill, score.correct, score.total) && ` (estimated band: ${estimateBand(score.skill, score.correct, score.total)})`}</span>)}
                  <span className="text-sm text-muted-foreground">{formatDateTime(attempt.finishedAt!)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </Page>
  );
}
