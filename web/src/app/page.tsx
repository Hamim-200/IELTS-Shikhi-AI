import { Suspense } from "react";
import { connection } from "next/server";
import { ChoosePath } from "@/components/sections/choose-path";
import { FaqSection } from "@/components/sections/faq-section";
import { FeaturesSection } from "@/components/sections/features-section";
import { FinalCta } from "@/components/sections/final-cta";
import { GapSection } from "@/components/sections/gap-section";
import { Hero } from "@/components/sections/hero";
import { LevelCheckSection } from "@/components/sections/level-check-section";
import { ReviewsSection } from "@/components/sections/reviews-section";
import { demoReviews } from "@/content/home";
import { listPublicReviews } from "@/lib/db/platform";

// Approved student reviews. The demo reviews stay until there are at least four real ones.
async function Reviews() {
  await connection();
  const reviews = await listPublicReviews().catch(() => []);
  return <ReviewsSection reviews={reviews.length >= 4 ? reviews : demoReviews} />;
}

// The navbar and footer come from app/layout.tsx.
export default function HomePage() {
  return (
    <main id="main-content">
      <Hero />
      <GapSection />
      <ChoosePath />
      <LevelCheckSection />
      <FeaturesSection />
      <FaqSection />
      <Suspense fallback={<ReviewsSection reviews={demoReviews} />}>
        <Reviews />
      </Suspense>
      <FinalCta />
    </main>
  );
}