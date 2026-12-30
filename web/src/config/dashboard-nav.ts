import {
  BarChart3,
  Bell,
  BookA,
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
  LayoutDashboard,
  LifeBuoy,
  ListChecks,
  Mail,
  MessageSquareText,
  Mic,
  Route,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trophy,
  TrendingUp,
  UserRound,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/lib/auth/roles";

// Sidebar items for each role. Pages that aren't built yet show a "coming soon" page.
// To build a page later: create web/src/app/dashboard/<slug>/page.tsx and set `ready: true` here.

export type DashboardNavItem = {
  label: string;
  /** The page lives at /dashboard/<slug>. An empty slug is the dashboard home. */
  slug: string;
  /** Other sections that belong to this item, for example a student's report under "Users". */
  also?: string[];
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
    { label: "Live classes", slug: "live-classes", icon: Video, description: "Classes with a teacher, live online. Join from here.", ready: true },
    { label: "Learning path", slug: "learning-path", icon: Route, description: "Your 12 stages or Path to IELTS, step by step.", ready: true },
    { label: "Lessons", slug: "lessons", icon: BookOpen, description: "Grammar, vocabulary and skills lessons with Bangla and English explanations.", ready: true },
    { label: "Practice", slug: "practice", icon: Target, description: "Listening, Reading, Writing and Speaking practice.", ready: true },
    { label: "Speaking partner", slug: "speaking", icon: Mic, badge: "AI", description: "Talk to an AI friend who corrects your English, or take a speaking test with estimated scores.", ready: true },
    { label: "Mock tests", slug: "mock-tests", icon: ClipboardList, description: "Full IELTS-style tests with timing, so you know what to expect.", ready: true },
    { label: "AI tutor", slug: "ai-tutor", icon: Bot, badge: "AI", description: "Ask questions and get feedback on your writing and speaking. Feedback is an estimate, not an official score.", ready: true },
    { label: "Vocabulary", slug: "vocabulary", icon: GraduationCap, description: "Word lists and quick reviews to grow your vocabulary.", ready: true },
    { label: "Games", slug: "games", icon: Gamepad2, description: "Your results, words, quilt and town. Open the games from here.", ready: true },
    { label: "Rewards", slug: "rewards", icon: Trophy, description: "Your XP, level, streak, badges, missions and the weekly leaderboard.", ready: true },
    { label: "Progress", slug: "progress", icon: TrendingUp, description: "See what you finished and what to practice next.", ready: true },
    { label: "Write a review", slug: "reviews", icon: Star, description: "Tell us what you think of IELTS Shikhi AI.", ready: true },
    { label: "Teacher feedback", slug: "feedback", icon: MessageSquareText, description: "Comments from your teacher on your submitted work.", ready: true },
    { label: "Schedule", slug: "schedule", icon: CalendarDays, description: "Your classes and deadlines.", ready: true },
  ],
  teacher: [
    home,
    { label: "Live classes", slug: "live-classes", icon: Video, description: "The live classes you teach, with the time, topics and link.", ready: true },
    { label: "AI assistant", slug: "assistant", icon: Sparkles, badge: "AI", description: "Check homework, plan exams and fill in sheets. You confirm everything.", ready: true },
    { label: "My students", slug: "students", icon: Users, description: "The students assigned to you and how they're doing.", ready: true },
    { label: "Notifications", slug: "notifications", icon: Bell, description: "Send a message to your students.", ready: true },
    { label: "Courses", slug: "courses", icon: BookOpen, description: "The courses you teach.", ready: true },
    { label: "Lessons & materials", slug: "materials", icon: FolderOpen, description: "Create lessons and link extra materials.", ready: true },
    { label: "Game materials", slug: "game-materials", icon: Gamepad2, description: "Upload passages, words and sentences for all four games.", ready: true },
    { label: "Question bank", slug: "questions", icon: FileQuestion, description: "Create and organise practice questions.", ready: true },
    { label: "Submissions", slug: "submissions", icon: ClipboardCheck, description: "Student work waiting for your review.", ready: true },
    { label: "Feedback", slug: "feedback", icon: MessageSquareText, description: "Feedback you've given to students.", ready: true },
    { label: "Schedule", slug: "schedule", icon: CalendarDays, description: "Your classes and deadlines.", ready: true },
    { label: "Write a review", slug: "reviews", icon: Star, description: "Tell us what you think of IELTS Shikhi AI.", ready: true },
  ],
  admin: [
    home,
    { label: "Approvals", slug: "approvals", icon: ShieldCheck, description: "Approve or reject new students and teachers.", ready: true },
    { label: "Notifications", slug: "notifications", icon: Bell, description: "Send a message to students, teachers or both.", ready: true },
    { label: "Users", slug: "users", also: ["students"], icon: Users, description: "All students and teachers in one place. Search, approve and download the list.", ready: true },
    { label: "Live classes", slug: "live-classes", icon: Video, description: "Plan live classes: the teacher, time, topics and link.", ready: true },
    { label: "Courses", slug: "courses", icon: BookOpen, description: "Courses, categories, lessons and materials.", ready: true },
    { label: "Lessons & materials", slug: "materials", icon: FolderOpen, description: "All lessons, built-in and from teachers.", ready: true },
    { label: "Question bank", slug: "questions", icon: FileQuestion, description: "All practice questions.", ready: true },
    { label: "Game materials", slug: "game-materials", icon: Gamepad2, description: "Approve what teachers upload for the games, and add your own.", ready: true },
    { label: "Word of the day", slug: "word-of-day", icon: BookA, description: "The one word everyone sees each day. Add, change or delete words.", ready: true },
    { label: "Mock exams", slug: "mock-exams", icon: ListChecks, description: "Create and schedule mock exams.", ready: true },
    { label: "Reviews", slug: "reviews", icon: Star, description: "Approve reviews from students and teachers before they appear on the homepage.", ready: true },
    { label: "Newsletter", slug: "newsletter", icon: Mail, description: "Send updates and offers by email to everyone who subscribed.", ready: true },
    { label: "Subscriptions", slug: "subscriptions", icon: CreditCard, description: "Plans and payments.", ready: true },
    { label: "Analytics", slug: "analytics", icon: BarChart3, description: "How the platform is being used.", ready: true },
    { label: "Site settings", slug: "site-settings", icon: Settings, description: "Website content and system settings.", ready: true },
  ],
};

// Shown at the bottom of the sidebar for everyone.
export const dashboardFooterNav: DashboardNavItem[] = [
  { label: "Profile", slug: "profile", icon: UserRound, description: "Your name, photo, contact number and institution.", ready: true },
  { label: "Help & support", slug: "help", icon: LifeBuoy, description: "Guides and a way to contact us.", ready: true },
];

// Pages without a sidebar item (opened from the top bar).
// Pages that are not in the sidebar but still open inside the dashboard. (Students read notifications under the bell.)
const extraPages: DashboardNavItem[] = [
  // Teachers and the admin can try it too. Students have it in the sidebar.
  { label: "Speaking partner", slug: "speaking", icon: Mic, description: "What students use to practise speaking with the AI.", ready: true },
];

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
  return dashboardPagesFor(role).find((item) => item.slug === slug || item.also?.includes(slug));
}
