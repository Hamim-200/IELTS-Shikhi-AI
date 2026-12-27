import type { Metadata } from "next";
import { StudentReport } from "@/components/learning/student-report";
import { Heading, Page } from "@/components/learning/ui";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Progress", robots: { index: false, follow: false } };

export default async function ProgressPage() {
  const user = await requireRole(["student"], "/dashboard/progress");
  return (
    <Page>
      <Heading title="How you're doing" text="Your scores show what to practise next." />
      <StudentReport userId={user.id} workHref="/dashboard/feedback" />
    </Page>
  );
}
