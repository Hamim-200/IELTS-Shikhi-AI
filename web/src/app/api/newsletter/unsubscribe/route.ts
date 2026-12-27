import { unsubscribe } from "@/lib/db/newsletter";

// POST /api/newsletter/unsubscribe?t=...: the button on our page, and the "Unsubscribe" button of mail apps.
// The secret in the link is the proof, so there is no login. Opening the link (GET) changes nothing,
// because mail apps open links by themselves to check them.
export async function POST(request: Request) {
  await unsubscribe(new URL(request.url).searchParams.get("t") ?? "");
  return Response.json({ ok: true });
}
