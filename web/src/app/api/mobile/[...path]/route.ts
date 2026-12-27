import { connection } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getDashboardNotifications } from "@/lib/dashboard-notifications";
import { getSettings } from "@/lib/db/platform";
import { mobileUser, notFound, send, signedOut } from "@/lib/mobile/http";
import { contact, screens, ticketRows } from "@/lib/mobile/screens";

// GET /api/mobile/<screen>: the data for one screen of the mobile app.

export async function GET(request: Request, { params }: RouteContext<"/api/mobile/[...path]">) {
  await connection();
  const [name, id = "", extra] = (await params).path;
  if (extra) return notFound();

  // What the sign-in screen needs before anyone is signed in.
  if (name === "config") return send({ google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) });

  // Also for accounts that still wait for approval.
  if (name === "me" || name === "help" || name === "notifications") {
    const user = (await getSession())?.user;
    if (!user) return signedOut();
    if (name === "notifications") {
      const items = await getDashboardNotifications(user);
      // The app shows a title and a text, so the sender goes on the first line of the text.
      return send({ items: items.map(({ from, ...item }) => (from ? { ...item, body: `From ${from}\n${item.body}` } : item)) });
    }
    if (name === "help") return send({ tickets: await ticketRows(user.id), ...(await contact()) });
    const [notices, { announcement }] = await Promise.all([getDashboardNotifications(user), getSettings()]);
    const { id: userId, name: fullName, email, image, role, status, phone, institution } = user;
    return send({
      user: { id: userId, name: fullName, email, image: image ?? null, role: role ?? null, status: role === "admin" ? "approved" : (status ?? "pending"), phone: phone ?? null, institution: institution ?? null },
      // The phone remembers which ones were opened, like the browser does on the website.
      notices: notices.map((item) => item.id),
      announcement,
    });
  }

  const screen = Object.hasOwn(screens, name) ? screens[name] : null;
  if (!screen) return notFound();
  const { user, error } = await mobileUser(screen.roles);
  if (error) return error;
  const data = await screen.load(user, id, new URL(request.url).searchParams);
  return data ? send(data) : notFound();
}
