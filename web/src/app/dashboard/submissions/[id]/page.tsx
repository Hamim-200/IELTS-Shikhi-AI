import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { saveFeedbackAction } from "@/app/dashboard/manage-actions";
import { ActionForm } from "@/components/learning/action-form";
import { SubmissionView } from "@/components/learning/submission-view";
import { Card, Heading, Page, inputBox } from "@/components/learning/ui";
import { canReview, getSubmission } from "@/lib/db/classroom";
import { getPeople } from "@/lib/db/platform";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Review work", robots: { index: false, follow: false } };

const bands = Array.from({ length: 17 }, (_, index) => 9 - index / 2);

export default async function ReviewSubmissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole(["teacher", "admin"], `/dashboard/submissions/${id}`);
  const item = await getSubmission(id);
  if (!item || !(await canReview(user, item))) notFound();
  const student = (await getPeople([item.userId])).get(item.userId);
  const labels = item.skill === "writing" ? ["Task", "Coherence", "Vocabulary", "Grammar"] : ["Fluency", "Vocabulary", "Grammar", "Pronunciation"];
  return (
    <Page narrow>
      <Heading title={`${student?.name ?? "Student"}: ${item.title}`} back={user.role === "teacher" ? { href: "/dashboard/submissions", label: "Submissions" } : { href: `/dashboard/students/${item.userId}`, label: "Student" }} />
      <SubmissionView item={item} />
      <Card title={item.feedback ? "Change your feedback" : "Write feedback"}>
        <ActionForm action={saveFeedbackAction.bind(null, item._id)} submit="Send feedback" next={user.role === "teacher" ? "/dashboard/submissions" : undefined}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {labels.map((name) => <label key={name} className="text-sm font-semibold">{name}<select name={`score-${name}`} defaultValue={item.feedback?.scores.find((row) => row.label === name)?.score ?? ""} className={`${inputBox} mt-1.5`}><option value="">No score</option>{bands.map((band) => <option key={band} value={band}>{band.toFixed(1)}</option>)}</select></label>)}
          </div>
          <label className="block text-sm font-semibold">Comment<textarea name="comment" required minLength={10} maxLength={5000} rows={7} defaultValue={item.feedback?.comment} placeholder="One thing that works, one or two things to change, and what to do next." className={`${inputBox} mt-1.5`} /></label>
        </ActionForm>
      </Card>
    </Page>
  );
}
