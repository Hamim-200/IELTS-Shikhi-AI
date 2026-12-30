import type { Metadata } from "next";
import { Heading, Page } from "@/components/learning/ui";
import { LiveClassForm } from "@/components/live-classes/live-class-form";
import { listCourses, listMembers } from "@/lib/db/classroom";
import { requireRole } from "@/lib/learning/access";
import { LIVE_CLASSES_PATH } from "@/lib/live-classes/types";

export const metadata: Metadata = { title: "New live class", robots: { index: false, follow: false } };

export default async function NewLiveClassPage() {
  const user = await requireRole(["admin"], `${LIVE_CLASSES_PATH}/new`);
  const [teachers, courses] = await Promise.all([listMembers("teacher", { approved: true }), listCourses(user)]);
  return (
    <Page narrow>
      <Heading title="New live class" back={{ href: LIVE_CLASSES_PATH, label: "Live classes" }} />
      <LiveClassForm teachers={teachers} courses={courses.filter((course) => course.active)} />
    </Page>
  );
}
