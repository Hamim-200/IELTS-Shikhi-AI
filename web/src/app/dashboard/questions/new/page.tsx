import type { Metadata } from "next";
import { SetForm } from "@/components/learning/manage-forms";
import { Heading, Page } from "@/components/learning/ui";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "New practice set", robots: { index: false, follow: false } };

export default async function NewSetPage() {
  await requireRole(["teacher", "admin"], "/dashboard/questions/new");
  return <Page narrow><Heading title="New practice set" back={{ href: "/dashboard/questions", label: "Question bank" }} /><SetForm /></Page>;
}
