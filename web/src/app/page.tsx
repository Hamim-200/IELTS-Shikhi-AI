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
import { listPublicReviews } from "@/lib/db/platform";

// Reviews from our own students and teachers, once the admin approved them. Without any, the section stays away.
async function Reviews() {
  await connection();
  const reviews = await listPublicReviews().catch(() => []);
  return reviews.length > 0 && <ReviewsSection reviews={reviews} />;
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
      <Suspense>
        <Reviews />
      </Suspense>
      <FinalCta />
    </main>
  );
}
