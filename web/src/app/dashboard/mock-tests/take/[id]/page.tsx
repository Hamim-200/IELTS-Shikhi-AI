import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { MockRunner } from "@/components/learning/mock-runner";
import { Heading, Page } from "@/components/learning/ui";
import { getMock, getMockAttempt, getMockSets } from "@/lib/db/learning";
import { requireRole } from "@/lib/learning/access";
import { toPublicSet } from "@/lib/learning/grading";

export const metadata: Metadata = { title: "Mock test", robots: { index: false, follow: false } };

export default async function TakeMockPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole(["student"], "/dashboard/mock-tests");
  const attempt = await getMockAttempt(id);
  if (!attempt || attempt.userId !== user.id) notFound();
  if (attempt.finishedAt) redirect(`/dashboard/mock-tests/result/${id}`);
  const mock = await getMock(attempt.mockId);
  if (!mock) notFound();
  const sets = await getMockSets(mock);
  return (
    <Page>
      <Heading title={mock.title} />
      <MockRunner attemptId={id} sets={sets.map(toPublicSet)} />
    </Page>
  );
}
