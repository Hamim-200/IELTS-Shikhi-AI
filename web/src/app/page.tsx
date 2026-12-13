import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { ChoosePath } from "@/components/sections/choose-path";
import { FeaturesSection } from "@/components/sections/features-section";
import { GapSection } from "@/components/sections/gap-section";
import { Hero } from "@/components/sections/hero";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <Hero />
        <GapSection />
        <ChoosePath />
        <FeaturesSection />
      </main>
      <Footer />
    </>
  );
}