import { connection } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/session";
import { getDashboardClasses, getDashboardNotifications, readDashboardNotifications } from "@/lib/dashboard-notifications";

// GET /api/notifications: the dashboard asks this now and then, so new messages and live classes appear without reloading the page.

export async function GET() {
  await connection();
  const user = (await getSession())?.user;
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
  const [items, classes] = await Promise.all([getDashboardNotifications(user), getDashboardClasses(user)]);
  return Response.json({ items, classes }, { headers: { "Cache-Control": "no-store" } });
}

const readSchema = z.object({ ids: z.array(z.string().max(80)).max(50) });

// POST /api/notifications { ids }: the person read these messages.
export async function POST(request: Request) {
  // Only our own pages may send this. JSON from another site is stopped by the browser first.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return Response.json({ error: "Send JSON." }, { status: 415 });
  const user = (await getSession())?.user;
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
  const parsed = readSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Please send the ids." }, { status: 400 });
  await readDashboardNotifications(user, parsed.data.ids);
  return Response.json({ ok: true });
}
