import { connection } from "next/server";
import { getDailyWord } from "@/lib/db/daily-words";

// GET /api/word-of-day: today's word, for everyone, logged in or not.
export async function GET() {
  await connection();
  return Response.json({ word: await getDailyWord() }, { headers: { "Cache-Control": "no-store" } });
}
