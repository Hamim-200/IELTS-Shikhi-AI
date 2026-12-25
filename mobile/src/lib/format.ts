import type { ScheduleItem, Skill } from "@/lib/types";

// Dates are shown in Bangladesh time, like on the website.
const zone = "Asia/Dhaka";
const dateTime = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: zone });
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: zone });
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
export const formatDate = (iso: string) => date.format(new Date(iso));
export const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);
export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
export const isBangla = (text: string) => /[\u0980-\u09FF]/.test(text);
export function clock(seconds: number) {
  const safe = Math.max(0, Math.round(seconds));
  const hours = Math.floor(safe / 3600);
  const rest = `${String(Math.floor((safe % 3600) / 60)).padStart(hours ? 2 : 1, "0")}:${String(safe % 60).padStart(2, "0")}`;
  return hours ? `${hours}:${rest}` : rest;
}

export const skillNames: Record<Skill, string> = { listening: "Listening", reading: "Reading", writing: "Writing", speaking: "Speaking", grammar: "Grammar" };
export const eventKinds: Record<ScheduleItem["kind"], { label: string; tone: "blue" | "amber" | "red" }> = {
  class: { label: "Class", tone: "blue" },
  deadline: { label: "Deadline", tone: "amber" },
  exam: { label: "Exam", tone: "red" },
};
