import { ChoosePath } from "@/components/sections/choose-path";
import { FaqSection } from "@/components/sections/faq-section";
import { FeaturesSection } from "@/components/sections/features-section";
import { GapSection } from "@/components/sections/gap-section";
import { Hero } from "@/components/sections/hero";
import { ReviewsSection } from "@/components/sections/reviews-section";
import { demoReviews } from "@/content/home";

// The navbar and footer come from app/layout.tsx.
export default function HomePage() {
  return (
    <main id="main-content">
      <Hero />
      <GapSection />
      <ChoosePath />
      <FeaturesSection />
      <FaqSection />
      <ReviewsSection reviews={demoReviews} />
    </main>
  );
}