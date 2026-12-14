import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { ChoosePath } from "@/components/sections/choose-path";
import { FaqSection } from "@/components/sections/faq-section";
import { FeaturesSection } from "@/components/sections/features-section";
import { GapSection } from "@/components/sections/gap-section";
import { Hero } from "@/components/sections/hero";
import { ReviewsSection } from "@/components/sections/reviews-section";
import { demoReviews } from "@/content/home";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <Hero />
        <GapSection />
        <ChoosePath />
        <FeaturesSection />
        <FaqSection />
        <ReviewsSection reviews={demoReviews} />
      </main>
      <Footer />
    </>
  );
}