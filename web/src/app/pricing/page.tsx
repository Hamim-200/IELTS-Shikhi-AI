import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon-page";

export const metadata: Metadata = { title: "Pricing" };

export default function PricingPage() {
  return <ComingSoonPage feature="Pricing" />;
}