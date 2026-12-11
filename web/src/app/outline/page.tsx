import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon-page";

export const metadata: Metadata = { title: "Outline" };

export default function OutlinePage() {
  return <ComingSoonPage feature="Outline" />;
}