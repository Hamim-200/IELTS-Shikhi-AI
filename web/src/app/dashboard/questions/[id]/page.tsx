import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SetForm } from "@/components/learning/manage-forms";
import { Heading, Page } from "@/components/learning/ui";
import { getSet } from "@/lib/db/learning";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Edit practice set", robots: { index: false, follow: false } };

export default async function EditSetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole(["teacher", "admin"], "/dashboard/questions");
  const set = await getSet(id);
  if (!set || (user.role !== "admin" && set.createdBy?.id !== user.id)) notFound();
  return <Page narrow><Heading title="Edit practice set" back={{ href: "/dashboard/questions", label: "Question bank" }} /><SetForm set={set} /></Page>;
}
