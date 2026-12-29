import { BarChart3, Bell, BookOpen, Bot, CalendarDays, ClipboardList, CreditCard, FileQuestion, FolderOpen, Gamepad2, GraduationCap, LifeBuoy, ListChecks, MessageSquareText, PencilRuler, Settings, Star, Table2, TrendingUp, UserRound, Users, type LucideIcon } from "lucide-react-native";
import { Card, Row, Screen } from "@/components/ui";
import { openPath } from "@/lib/open-path";
import { useUser } from "@/lib/session";
import type { Role } from "@/lib/types";
import { router } from "expo-router";

// Everything that isn't in the tab bar. `path` is the website's page; openPath() uses the app's own screen when there is one.
type Item = { title: string; text?: string; icon: LucideIcon; path: string };
const groups: Record<Role, { title: string; items: Item[] }[]> = {
  student: [
    { title: "Learn", items: [
      { title: "AI tutor", text: "Ask in Bangla or English", icon: Bot, path: "/dashboard/ai-tutor" },
      { title: "Vocabulary", icon: GraduationCap, path: "/dashboard/vocabulary" },
      { title: "Mock tests", icon: ClipboardList, path: "/dashboard/mock-tests" },
      { title: "Games", text: "Learn English by playing", icon: Gamepad2, path: "/games" },
    ] },
    { title: "You", items: [
      { title: "Progress", icon: TrendingUp, path: "/dashboard/progress" },
      { title: "Teacher feedback", icon: MessageSquareText, path: "/dashboard/feedback" },
      { title: "Schedule", icon: CalendarDays, path: "/dashboard/schedule" },
      { title: "Plans", icon: CreditCard, path: "/pricing" },
    ] },
  ],
  teacher: [
    { title: "Teach", items: [
      { title: "My students", icon: Users, path: "/dashboard/students" },
      { title: "Feedback you've given", icon: MessageSquareText, path: "/dashboard/feedback" },
      { title: "Courses", icon: BookOpen, path: "/dashboard/courses" },
      { title: "Lessons & materials", icon: FolderOpen, path: "/dashboard/materials" },
      { title: "Question bank", icon: FileQuestion, path: "/dashboard/questions" },
      { title: "Game materials", icon: PencilRuler, path: "/dashboard/game-materials" },
      { title: "Games", icon: Gamepad2, path: "/games" },
      { title: "Excel sheets with AI", icon: Table2, path: "/dashboard/assistant?tool=sheet" },
    ] },
  ],
  admin: [
    { title: "Learning", items: [
      { title: "Courses", icon: BookOpen, path: "/dashboard/courses" },
      { title: "Lessons & materials", icon: FolderOpen, path: "/dashboard/materials" },
      { title: "Question bank", icon: FileQuestion, path: "/dashboard/questions" },
      { title: "Mock exams", icon: ListChecks, path: "/dashboard/mock-exams" },
      { title: "Game materials", icon: PencilRuler, path: "/dashboard/game-materials" },
      { title: "Games", icon: Gamepad2, path: "/games" },
    ] },
    { title: "Website", items: [
      { title: "Student reviews", icon: Star, path: "/dashboard/reviews" },
      { title: "Subscriptions", icon: CreditCard, path: "/dashboard/subscriptions" },
      { title: "Analytics", icon: BarChart3, path: "/dashboard/analytics" },
      { title: "Site settings", icon: Settings, path: "/dashboard/site-settings" },
    ] },
  ],
};

export default function More() {
  const role = useUser()?.role ?? null;
  if (!role) return null;
  return (
    <Screen title="More">
      {groups[role].map((group) => (
        <Card key={group.title} title={group.title}>
          {group.items.map((item, index) => {
            // The Excel tool has no screen of its own, unlike the rest of the assistant.
            const open = () => (item.path.includes("tool=sheet") ? router.push({ pathname: "/web", params: { path: item.path, title: item.title } }) : openPath(item.path, role, item.title));
            return <Row key={item.path} last={index === group.items.length - 1} icon={item.icon} title={item.title} text={item.text} onPress={open} />;
          })}
        </Card>
      ))}
      <Card>
        <Row icon={UserRound} title="Profile" onPress={() => router.push("/profile")} />
        <Row last={role === "admin"} icon={Bell} title="Notifications" onPress={() => router.push("/notifications")} />
        {role !== "admin" && <Row last icon={LifeBuoy} title="Help & support" onPress={() => router.push("/help")} />}
      </Card>
    </Screen>
  );
}
