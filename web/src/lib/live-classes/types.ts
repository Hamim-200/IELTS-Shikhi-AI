// A live class, as the browser gets it. Dates are text, because the list also comes from /api/notifications.

export const LIVE_CLASSES_PATH = "/dashboard/live-classes";
export const CLASS_MINUTES = [30, 45, 60, 75, 90, 120, 150, 180];
/** The bell reminds people this long before a class. */
export const REMIND_MINUTES = 15;

export type LiveClass = {
  id: string;
  title: string;
  topics: string;
  teacher: { name: string; image: string | null };
  /** Who it is for: "All students" or a course. */
  audience: string;
  startsAt: string;
  endsAt: string;
  link: string;
  passcode: string;
  note: string;
  recording: string;
  cancelled: boolean;
};

export type ClassState = "live" | "coming" | "past" | "cancelled";

/** Worked out from the clock, so a class goes live by itself. */
export function classState(item: Pick<LiveClass, "startsAt" | "endsAt" | "cancelled">, now: number): ClassState {
  if (now >= Date.parse(item.endsAt)) return item.cancelled ? "cancelled" : "past";
  if (item.cancelled) return "cancelled";
  return now >= Date.parse(item.startsAt) ? "live" : "coming";
}

/** "in 5 minutes", "in 3 hours" */
export function startsIn(startsAt: string, now: number) {
  const minutes = Math.max(1, Math.ceil((Date.parse(startsAt) - now) / 60_000));
  if (minutes < 60) return `in ${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `in ${hours} ${hours === 1 ? "hour" : "hours"}`;
  const days = Math.round(hours / 24);
  return `in ${days} ${days === 1 ? "day" : "days"}`;
}
