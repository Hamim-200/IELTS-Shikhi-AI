import type { Metadata } from "next";
import { AiTutor } from "@/components/learning/ai-tutor";
import { Page } from "@/components/learning/ui";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "AI tutor", robots: { index: false, follow: false } };

export default async function AiTutorPage() {
  await requireRole(["student"], "/dashboard/ai-tutor");
  return <Page><h1 className="sr-only">AI tutor</h1><AiTutor /></Page>;
}
