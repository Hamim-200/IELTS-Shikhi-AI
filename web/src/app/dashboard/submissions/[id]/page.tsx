import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FeedbackForm } from "@/components/assistant/feedback-form";
import { SubmissionView } from "@/components/learning/submission-view";
import { Card, Heading, Page } from "@/components/learning/ui";
import { labelsFor } from "@/lib/ai/teacher";
import { canReview, getSubmission } from "@/lib/db/classroom";
import { getPeople } from "@/lib/db/platform";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Review work", robots: { index: false, follow: false } };

export default async function ReviewSubmissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole(["teacher", "admin"], `/dashboard/submissions/${id}`);
  const item = await getSubmission(id);
  if (!item || !(await canReview(user, item))) notFound();
  const student = (await getPeople([item.userId])).get(item.userId);
  const labels = labelsFor(item.skill);
  return (
    <Page narrow>
      <Heading title={`${student?.name ?? "Student"}: ${item.title}`} back={user.role === "teacher" ? { href: "/dashboard/submissions", label: "Submissions" } : { href: `/dashboard/students/${item.userId}`, label: "Student" }} />
      <SubmissionView item={item} />
      <Card title={item.feedback ? "Change your feedback" : "Write feedback"}>
        <FeedbackForm
          id={item._id}
          labels={labels}
          scores={Object.fromEntries((item.feedback?.scores ?? []).map((row) => [row.label, String(row.score)]))}
          comment={item.feedback?.comment ?? ""}
          canDraft={item.words >= 10}
          next={user.role === "teacher" ? "/dashboard/submissions" : undefined}
        />
      </Card>
    </Page>
  );
}
