// Date-time fields are typed and shown in Bangladesh time (UTC+6, no summer time).

/** A typed "2026-12-30T18:00" as a date, or null. */
export function dhakaDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+06:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** A date for a datetime-local field. */
export const localValue = (date: Date | null | undefined) => (date ? new Date(date.getTime() + 6 * 3_600_000).toISOString().slice(0, 16) : "");
