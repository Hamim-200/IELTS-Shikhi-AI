import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, FileCheck2, Table2 } from "lucide-react";
import { HomeworkTool } from "@/components/assistant/homework-tool";
import { ScheduleTool } from "@/components/assistant/schedule-tool";
import { SheetTool } from "@/components/assistant/sheet-tool";
import { Page, formatDateTime } from "@/components/learning/ui";
import { isAiConfigured } from "@/lib/ai/provider";
import { listCourses, listEvents, listSubmissionsFor, teacherStudentIds } from "@/lib/db/classroom";
import { getPeople } from "@/lib/db/platform";
import { requireRole } from "@/lib/learning/access";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "AI assistant", robots: { index: false, follow: false } };

const tools = [
  { id: "homework", label: "Check homework", icon: FileCheck2 },
  { id: "schedule", label: "Plan exams", icon: CalendarClock },
  { id: "sheet", label: "Fill in a sheet", icon: Table2 },
] as const;

export default async function AssistantPage({ searchParams }: { searchParams: Promise<{ tool?: string }> }) {
  const user = await requireRole(["teacher"], "/dashboard/assistant");
  const { tool: wanted } = await searchParams;
  const tool = tools.find((item) => item.id === wanted)?.id ?? "homework";
  return (
    <Page narrow>
      <header className="relative isolate overflow-hidden rounded-3xl bg-navy p-6 text-white shadow-lift sm:p-8">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_90%_at_90%_0%,rgba(49,88,200,0.65),transparent_70%)]" />
        <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">Hand over the slow work</h1>
        <p className="mt-2 max-w-xl text-white/75">The AI prepares it. You check it, change it, and decide what happens.</p>
        <nav aria-label="Assistant tools" className="mt-6 flex flex-wrap gap-2">
          {tools.map((item) => (
            <Link key={item.id} href={`/dashboard/assistant?tool=${item.id}`} aria-current={item.id === tool ? "page" : undefined} className={cn("inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-highlight", item.id === tool ? "bg-white text-navy" : "border border-white/20 hover:bg-white/10")}>
              <item.icon aria-hidden="true" className="size-4" />{item.label}
            </Link>
          ))}
        </nav>
      </header>
      {!isAiConfigured() && <p className="rounded-2xl border border-highlight/40 bg-highlight/10 p-4">The AI isn&apos;t switched on yet. Add GEMINI_API_KEY to the .env file and restart the site.</p>}
      {tool === "homework" && <Homework user={user} />}
      {tool === "schedule" && <Schedule user={user} />}
      {tool === "sheet" && <SheetTool students={(await teacherStudentIds(user.id)).length} />}
    </Page>
  );
}

type User = { id: string; name: string; role: string };

async function Homework({ user }: { user: User }) {
  const waiting = (await listSubmissionsFor(user, "waiting")).slice(0, 6);
  const people = await getPeople(waiting.map((item) => item.userId));
  return <HomeworkTool waiting={waiting.map((item) => ({ id: item._id, student: people.get(item.userId)?.name ?? "Student", title: item.title, detail: formatDateTime(item.createdAt) }))} />;
}

async function Schedule({ user }: { user: User }) {
  const courses = await listCourses(user);
  const events = await listEvents(courses.map((course) => course._id), { upcoming: true });
  return <ScheduleTool courses={courses.map((course) => ({ id: course._id, title: course.title, students: course.studentIds.length }))} taken={events.map((event) => ({ courseId: event.courseId, title: event.title, at: event.at.getTime() }))} />;
}
