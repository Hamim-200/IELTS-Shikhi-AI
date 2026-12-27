import { connection } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getDashboardNotifications } from "@/lib/dashboard-notifications";

// GET /api/notifications: the bell asks this now and then, so new messages appear without reloading the page.

export async function GET() {
  await connection();
  const user = (await getSession())?.user;
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
  return Response.json({ items: await getDashboardNotifications(user) }, { headers: { "Cache-Control": "no-store" } });
}
