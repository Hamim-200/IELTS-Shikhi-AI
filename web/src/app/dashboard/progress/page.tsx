import type { Metadata } from "next";
import { submitReviewAction } from "@/app/dashboard/learning-actions";
import { ActionForm } from "@/components/learning/action-form";
import { StudentReport } from "@/components/learning/student-report";
import { Card, Heading, Page, Tag, inputBox } from "@/components/learning/ui";
import { getReview } from "@/lib/db/platform";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Progress", robots: { index: false, follow: false } };

export default async function ProgressPage() {
  const user = await requireRole(["student"], "/dashboard/progress");
  const review = await getReview(user.id);
  return (
    <Page>
      <Heading title="How you're doing" text="Your scores show what to practise next." />
      <StudentReport userId={user.id} workHref="/dashboard/feedback" />
      <Card title="Review IELTS Shikhi AI" action={review && <Tag tone={review.status === "approved" ? "green" : "amber"}>{review.status === "approved" ? "On the homepage" : review.status === "rejected" ? "Not shown" : "Waiting for the admin"}</Tag>}>
        <ActionForm action={submitReviewAction} submit={review ? "Update review" : "Send review"}>
          <p className="text-sm text-muted-foreground">If the admin approves it, your review appears on the homepage with your first name and last initial.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">Stars<select name="rating" defaultValue={review?.rating ?? 5} className={`${inputBox} mt-1.5`}>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></label>
            <label className="text-sm font-semibold">What you&apos;re learning<input name="goal" required maxLength={40} defaultValue={review?.goal ?? "IELTS learner"} className={`${inputBox} mt-1.5`} /></label>
          </div>
          <label className="block text-sm font-semibold">Your review<textarea name="text" required minLength={20} maxLength={300} rows={3} defaultValue={review?.text} className={`${inputBox} mt-1.5`} /></label>
        </ActionForm>
      </Card>
    </Page>
  );
}
