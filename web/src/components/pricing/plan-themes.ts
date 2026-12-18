import { BookOpenText, ClipboardCheck, GraduationCap, type LucideIcon } from "lucide-react";
import type { PlanId } from "@/content/pricing";

// Icon and colours for each plan. Written out in full so Tailwind can find the class names.
// Colours follow the roadmap: Basic English = teal, IELTS = blue, mock tests = amber.
export const planThemes: Record<
  PlanId,
  { icon: LucideIcon; iconBox: string; bar: string; accentText: string; check: string }
> = {
  "basic-english": {
    icon: BookOpenText,
    iconBox: "bg-teal-50 text-teal-600 ring-teal-100",
    bar: "from-teal-400 to-sky-400",
    accentText: "text-teal-700",
    check: "bg-teal-500/15 text-teal-700",
  },
  ielts: {
    icon: GraduationCap,
    iconBox: "bg-white/10 text-sky-300 ring-white/15",
    bar: "from-primary via-indigo-500 to-sky-400",
    accentText: "text-primary",
    check: "bg-primary/12 text-primary",
  },
  "mock-10": {
    icon: ClipboardCheck,
    iconBox: "bg-amber-50 text-amber-600 ring-amber-100",
    bar: "from-amber-400 to-orange-400",
    accentText: "text-amber-700",
    check: "bg-amber-500/15 text-amber-700",
  },
};
