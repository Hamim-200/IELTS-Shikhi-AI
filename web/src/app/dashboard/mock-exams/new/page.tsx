import type { Metadata } from "next";
import { MockForm } from "@/components/learning/manage-forms";
import { Heading, Page } from "@/components/learning/ui";
import { listSets } from "@/lib/db/learning";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "New mock test", robots: { index: false, follow: false } };

export default async function NewMockPage() {
  await requireRole(["admin"], "/dashboard/mock-exams/new");
  return <Page narrow><Heading title="New mock test" back={{ href: "/dashboard/mock-exams", label: "Mock exams" }} /><MockForm sets={await listSets({ all: true })} /></Page>;
}
