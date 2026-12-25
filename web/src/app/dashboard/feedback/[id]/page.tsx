import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SubmissionView, TeacherFeedback } from "@/components/learning/submission-view";
import { Heading, Page } from "@/components/learning/ui";
import { getSubmission } from "@/lib/db/classroom";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "My submission", robots: { index: false, follow: false } };

export default async function MySubmissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole(["student"], `/dashboard/feedback/${id}`);
  const item = await getSubmission(id);
  if (!item || item.userId !== user.id) notFound();
  return (
    <Page narrow>
      <Heading title={item.title} text={item.feedback ? undefined : "Your teacher hasn't reviewed this yet."} back={{ href: "/dashboard/feedback", label: "All my work" }} />
      <TeacherFeedback item={item} />
      <SubmissionView item={item} />
    </Page>
  );
}
