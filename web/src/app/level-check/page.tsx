import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon-page";

export const metadata: Metadata = {
  title: "Find your starting stage",
  description: "A free level check that suggests which stage of IELTS Shikhi AI to start from.",
};

// The quiz questions come later. For now this page says it opens soon.
export default function LevelCheckPage() {
  return (
    <ComingSoonPage
      feature="The level check"
      message="Soon you can answer a few quick questions here and see which stage to start from. For now, you can explore the full outline."
    />
  );
}