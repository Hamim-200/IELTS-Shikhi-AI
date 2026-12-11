import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon-page";

export const metadata: Metadata = { title: "Games" };

export default function GamesPage() {
  return <ComingSoonPage feature="Games" />;
}