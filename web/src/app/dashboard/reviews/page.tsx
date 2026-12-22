import type { Metadata } from "next";
import { reviewStatusAction } from "@/app/dashboard/manage-actions";
import { ActionButton } from "@/components/learning/action-form";
import { Empty, Heading, Page, Tag, formatDate } from "@/components/learning/ui";
import { listReviews } from "@/lib/db/platform";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Reviews", robots: { index: false, follow: false } };

export default async function ReviewsPage() {
  await requireRole(["admin"], "/dashboard/reviews");
  const reviews = await listReviews();
  reviews.sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"));
  return (
    <Page narrow>
      <Heading title="Student reviews" text="Approved reviews appear on the homepage. Once there are four, they replace the demo reviews." />
      {reviews.length === 0 && <Empty>No reviews yet. Students can write one on their Progress page.</Empty>}
      <ul className="space-y-3">
        {reviews.map((review) => (
          <li key={review._id} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <div className="flex flex-wrap items-center gap-2"><strong className="flex-1">{review.name} · {review.rating}/5</strong><Tag tone={review.status === "approved" ? "green" : review.status === "pending" ? "amber" : "red"}>{review.status === "approved" ? "On the homepage" : review.status === "pending" ? "Waiting" : "Hidden"}</Tag></div>
            <p className="text-sm text-muted-foreground">{review.goal} · {formatDate(review.createdAt)}</p>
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
