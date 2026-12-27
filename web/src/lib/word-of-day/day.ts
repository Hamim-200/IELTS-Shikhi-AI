// Used by the server and the browser.

export type DailyWord = { day: string; word: string; meaningBn: string; example: string };

const format = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" });

/** Today in Bangladesh, like 2026-12-27. The word changes at midnight there, for everyone. */
export const today = () => format.format(new Date());
