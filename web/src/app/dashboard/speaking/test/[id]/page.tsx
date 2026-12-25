import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { TestRunner } from "@/components/speaking/test-runner";
import { getTest, testQuestions } from "@/content/learning/speaking";
import { getSession } from "@/lib/db/speaking";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Speaking test", robots: { index: false, follow: false } };

export default async function SpeakingTestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole(["student", "teacher", "admin"], `/dashboard/speaking/test/${id}`);
  const session = await getSession(id, user.id);
  const test = session?.kind === "test" ? getTest(session.topicId) : undefined;
  if (!session || !test) notFound();
  if (session.report) redirect(`/dashboard/speaking/report/${id}`);
  return (
    <div className="mx-auto max-w-4xl">
      <TestRunner key={id} sessionId={id} title={test.title} card={test.card} questions={testQuestions(test)} answered={session.answered} />
    </div>
  );
}
