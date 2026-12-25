import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MockForm } from "@/components/learning/manage-forms";
import { Heading, Page } from "@/components/learning/ui";
import { getMock, listSets } from "@/lib/db/learning";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Edit mock test", robots: { index: false, follow: false } };

export default async function EditMockPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole(["admin"], "/dashboard/mock-exams");
  const [mock, sets] = await Promise.all([getMock(id), listSets({ all: true })]);
  if (!mock) notFound();
  return <Page narrow><Heading title="Edit mock test" back={{ href: "/dashboard/mock-exams", label: "Mock exams" }} /><MockForm mock={mock} sets={sets} /></Page>;
}
