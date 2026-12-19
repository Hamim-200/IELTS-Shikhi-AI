import {
  BarChart3,
  BookOpen,
  Bot,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  FileQuestion,
  FolderOpen,
  Gamepad2,
  GraduationCap,
  Keyboard,
  LayoutDashboard,
  LifeBuoy,
  ListChecks,
  MessageSquareText,
  Route,
  Settings,
  ShieldCheck,
  Star,
  Target,
  Trophy,
  TrendingUp,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/lib/auth/roles";

// Sidebar items for each role. Pages that aren't built yet show a "coming soon" page.
// To build a page later: create web/src/app/dashboard/<slug>/page.tsx and set `ready: true` here.

export type DashboardNavItem = {
  label: string;
  /** The page lives at /dashboard/<slug>. An empty slug is the dashboard home. */
  slug: string;
  icon: LucideIcon;
  /** Shown under the page title and on the coming soon page. */
  description: string;
  /** A small tag next to the label, for example "AI". */
  badge?: string;
  /** True when the page is built. False shows the coming soon page. */
  ready?: boolean;
};

const home: DashboardNavItem = {
  label: "Dashboard",
  slug: "",
  icon: LayoutDashboard,
  description: "Your overview",
  ready: true,
};

export const dashboardNav: Record<Role, DashboardNavItem[]> = {
  student: [
    home,
    { label: "Learning path", slug: "learning-path", icon: Route, description: "Your 12 stages or Path to IELTS, step by step." },
    { label: "Lessons", slug: "lessons", icon: BookOpen, description: "Grammar, vocabulary and skills lessons with Bangla and English explanations." },
    { label: "Practice", slug: "practice", icon: Target, description: "Listening, Reading, Writing and Speaking practice." },
    { label: "Mock tests", slug: "mock-tests", icon: ClipboardList, description: "Full IELTS-style tests with timing, so you know what to expect." },
    { label: "AI tutor", slug: "ai-tutor", icon: Bot, badge: "AI", description: "Ask questions and get feedback on your writing and speaking. Feedback is an estimate, not an official score." },
    { label: "Vocabulary", slug: "vocabulary", icon: GraduationCap, description: "Word lists and quick reviews to grow your vocabulary." },
    { label: "Games", slug: "games", icon: Gamepad2, description: "Your typing results and speed. Open the typing game from here.", ready: true },
    { label: "Rewards", slug: "rewards", icon: Trophy, description: "Your XP, level, streak, badges, missions and the weekly leaderboard.", ready: true },
    { label: "Progress", slug: "progress", icon: TrendingUp, description: "See what you finished and what to practice next." },
    { label: "Teacher feedback", slug: "feedback", icon: MessageSquareText, description: "Comments from your teacher on your submitted work." },
  ],
  teacher: [
    home,
    { label: "My students", slug: "students", icon: Users, description: "The students assigned to you and how they're doing." },
    { label: "Courses", slug: "courses", icon: BookOpen, description: "The courses you teach." },
    { label: "Lessons & materials", slug: "materials", icon: FolderOpen, description: "Create lessons and upload materials." },
    { label: "Typing content", slug: "typing-content", icon: Keyboard, description: "Add passages for the typing game: paragraph, Bangla meaning and key words.", ready: true },
    { label: "Question bank", slug: "questions", icon: FileQuestion, description: "Create and organise practice questions." },
    { label: "Submissions", slug: "submissions", icon: ClipboardCheck, description: "Student work waiting for your review." },
    { label: "Feedback", slug: "feedback", icon: MessageSquareText, description: "Feedback you've given to students." },
    { label: "Schedule", slug: "schedule", icon: CalendarDays, description: "Your classes and deadlines." },
  ],
  admin: [
    home,
    { label: "Approvals", slug: "approvals", icon: ShieldCheck, description: "Approve or reject new students and teachers.", ready: true },
    { label: "Students", slug: "students", icon: GraduationCap, description: "Manage student accounts." },
    { label: "Teachers", slug: "teachers", icon: Users, description: "Manage teacher accounts and assignments." },
    { label: "Courses", slug: "courses", icon: BookOpen, description: "Courses, categories, lessons and materials." },
    { label: "Question bank", slug: "questions", icon: FileQuestion, description: "All practice questions." },
    { label: "Typing content", slug: "typing-content", icon: Keyboard, description: "All typing game passages, including the demos.", ready: true },
    { label: "Mock exams", slug: "mock-exams", icon: ListChecks, description: "Create and schedule mock exams." },
    { label: "Reviews", slug: "reviews", icon: Star, description: "Approve student reviews before they appear on the homepage." },
    { label: "Subscriptions", slug: "subscriptions", icon: CreditCard, description: "Plans and payments." },
    { label: "Analytics", slug: "analytics", icon: BarChart3, description: "How the platform is being used." },
    { label: "Site settings", slug: "site-settings", icon: Settings, description: "Website content and system settings." },
  ],
};

// Shown at the bottom of the sidebar for everyone.
export const dashboardFooterNav: DashboardNavItem[] = [
  { label: "Profile", slug: "profile", icon: UserRound, description: "Your name, photo, contact number and institution.", ready: true },
  { label: "Help & support", slug: "help", icon: LifeBuoy, description: "Guides and a way to contact us." },
];

// Pages without a sidebar item (opened from the top bar).
// Pages that are not in the sidebar but still open inside the dashboard. (Notifications is a dropdown now.)
const extraPages: DashboardNavItem[] = [];

export function dashboardHref(slug: string) {
  return slug ? `/dashboard/${slug}` : "/dashboard";
}

/** All pages a role may open, sidebar and extra. */
export function dashboardPagesFor(role: Role) {
  return [...dashboardNav[role], ...dashboardFooterNav, ...extraPages];
}

/** The page for a path like /dashboard/lessons, or undefined. */
export function findDashboardPage(role: Role, pathname: string) {
  const slug = pathname.replace(/^\/dashboard\/?/, "").split("/")[0] ?? "";
  return dashboardPagesFor(role).find((item) => item.slug === slug);
}
