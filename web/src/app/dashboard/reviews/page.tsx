import type { Metadata } from "next";
import { reviewStatusAction } from "@/app/dashboard/manage-actions";
import { ActionButton } from "@/components/learning/action-form";
import { ReviewForm } from "@/components/learning/review-form";
import { Card, Empty, Heading, Page, Tag, formatDate } from "@/components/learning/ui";
import { getReview, listReviews } from "@/lib/db/platform";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Reviews", robots: { index: false, follow: false } };

const ownStatus = { approved: { tone: "green", label: "On the homepage" }, pending: { tone: "amber", label: "Waiting for the admin" }, rejected: { tone: "plain", label: "Not shown" } } as const;

/** The admin approves reviews here. Students and teachers write theirs. */
export default async function ReviewsPage() {
  const user = await requireRole(["student", "teacher", "admin"], "/dashboard/reviews");
  if (user.role !== "admin") {
    const review = await getReview(user.id);
    return (
      <Page narrow>
        <Heading title={review ? "Your review" : "Write a review"} text="What do you think of IELTS Shikhi AI? Other learners read it on the homepage." />
        <Card title={review ? "Change your review" : "How many stars?"} action={review && <Tag tone={ownStatus[review.status].tone}>{ownStatus[review.status].label}</Tag>}>
          <ReviewForm role={user.role === "teacher" ? "teacher" : "student"} review={review ? { rating: review.rating, goal: review.goal, text: review.text } : null} open />
        </Card>
      </Page>
    );
  }
  const reviews = await listReviews();
  reviews.sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"));
  return (
    <Page narrow>
      <Heading title="Reviews" text="Approved reviews appear on the homepage. Without any, the homepage has no review section." />
      {reviews.length === 0 && <Empty>No reviews yet. Students and teachers write them from their dashboards.</Empty>}
      <ul className="space-y-3">
        {reviews.map((review) => (
          <li key={review._id} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <div className="flex flex-wrap items-center gap-2"><strong className="flex-1">{review.name} · {review.rating}/5</strong><Tag tone={review.status === "approved" ? "green" : review.status === "pending" ? "amber" : "red"}>{review.status === "approved" ? "On the homepage" : review.status === "pending" ? "Waiting" : "Hidden"}</Tag></div>
            <p className="text-sm text-muted-foreground">{review.role === "teacher" ? "Teacher" : "Student"} · {review.goal} · {formatDate(review.createdAt)}</p>
            <p className="my-3">{review.text}</p>
            <div className="flex gap-2">
              {review.status !== "approved" && <ActionButton primary action={reviewStatusAction.bind(null, review._id, "approved")}>Approve</ActionButton>}
              {review.status !== "rejected" && <ActionButton danger action={reviewStatusAction.bind(null, review._id, "rejected")}>Hide</ActionButton>}
            </div>
          </li>
        ))}
      </ul>
    </Page>
  );
}
