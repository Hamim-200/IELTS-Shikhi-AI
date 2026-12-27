import { Star } from "lucide-react";
import { Section } from "@/components/shared/section";
import { cn } from "@/lib/utils";
import type { Review } from "@/types/review";

const avatarColors = [
  "from-blue-500 to-indigo-600",
  "from-teal-500 to-cyan-600",
  "from-violet-500 to-purple-600",
  "from-orange-500 to-rose-500",
  "from-emerald-500 to-teal-600",
];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function ReviewCard({ review, colorIndex }: { review: Review; colorIndex: number }) {
  return (
    <article className="w-80 max-w-full shrink-0 rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="flex gap-0.5 text-highlight" role="img" aria-label={`${review.rating} out of 5 stars`}>
        {Array.from({ length: 5 }, (_, i) => (
          <Star key={i} className={cn("size-4", i < review.rating ? "fill-current" : "text-border")} aria-hidden="true" />
        ))}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-foreground">“{review.text}”</p>
      <footer className="mt-4 flex items-center gap-3">
        <span
          aria-hidden="true"
          className={cn(
            "grid size-9 place-items-center rounded-full bg-linear-to-br text-xs font-bold text-white",
            avatarColors[colorIndex % avatarColors.length],
          )}
        >
          {initials(review.name)}
        </span>
        <div>
          <p className="text-sm font-semibold text-foreground">{review.name}</p>
          <p className="text-xs text-muted-foreground">{review.goal}</p>
        </div>
      </footer>
    </article>
  );
}

// One row of cards that scrolls sideways forever. The cards are listed twice so the loop has no gap.
function MarqueeRow({ reviews, reverse = false, offset = 0 }: { reviews: Review[]; reverse?: boolean; offset?: number }) {
  return (
    <div className="group overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] motion-reduce:overflow-x-auto">
      <div
        className={cn(
          "flex w-max animate-marquee py-2 group-hover:[animation-play-state:paused] motion-reduce:animate-none",
          reverse && "[animation-direction:reverse]",
        )}
      >
        {[...reviews, ...reviews].map((review, index) => {
          const copy = index >= reviews.length;
          return (
            <div key={`${review.id}-${index}`} aria-hidden={copy || undefined} className={cn("mr-5 flex", copy && "motion-reduce:hidden")}>
              <ReviewCard review={review} colorIndex={offset + (index % reviews.length)} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Two rows of four cards are wider than the page. With fewer, the same card would show twice at once. */
const ENOUGH_TO_SCROLL = 8;

// The reviews wall. Pass in only approved reviews.
export function ReviewsSection({ reviews }: { reviews: Review[] }) {
  const half = Math.ceil(reviews.length / 2);

  return (
    <Section id="reviews" labelledBy="reviews-heading" tone="light" className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-64 bg-[radial-gradient(50%_100%_at_50%_0%,rgba(120,149,232,0.18),transparent)]" />
      </div>

      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">Reviews</p>
        <h2
          id="reviews-heading"
          className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
        >
          Words from{" "}
          <span className="bg-linear-to-r from-primary via-indigo-500 to-violet-500 bg-clip-text text-transparent">
            {reviews.some((review) => review.teacher) ? "our learners and teachers" : "our learners"}
          </span>
        </h2>
      </div>

      {reviews.length < ENOUGH_TO_SCROLL ? (
        <ul className="mt-12 flex flex-wrap justify-center gap-5">
          {reviews.map((review, index) => (
            <li key={review.id} className="flex max-w-full"><ReviewCard review={review} colorIndex={index} /></li>
          ))}
        </ul>
      ) : (
        <div className="-mx-4 mt-12 space-y-4 sm:-mx-6">
          <MarqueeRow reviews={reviews.slice(0, half)} />
          <MarqueeRow reviews={reviews.slice(half)} reverse offset={2} />
        </div>
      )}
    </Section>
  );
}