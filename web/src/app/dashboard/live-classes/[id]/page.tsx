import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Heading, Page } from "@/components/learning/ui";
import { LiveClassForm } from "@/components/live-classes/live-class-form";
import { listCourses, listMembers } from "@/lib/db/classroom";
import { getLiveClass } from "@/lib/db/live-classes";
import { requireRole } from "@/lib/learning/access";
import { LIVE_CLASSES_PATH } from "@/lib/live-classes/types";

export const metadata: Metadata = { title: "Edit live class", robots: { index: false, follow: false } };

export default async function EditLiveClassPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole(["admin"], LIVE_CLASSES_PATH);
  const [item, teachers, courses] = await Promise.all([getLiveClass(id), listMembers("teacher", { approved: true }), listCourses(user)]);
  if (!item || item.cancelled) notFound();
  return (
    <Page narrow>
      <Heading title={item.title} text="If you change the time, teacher or link, everyone gets a notification." back={{ href: LIVE_CLASSES_PATH, label: "Live classes" }} />
      <LiveClassForm item={item} teachers={teachers} courses={courses.filter((course) => course.active || course._id === item.courseId)} />
    </Page>
  );
}
