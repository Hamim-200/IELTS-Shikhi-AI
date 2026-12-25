import { getAnswer, getSession } from "@/lib/db/speaking";
import { actionUser } from "@/lib/learning/access";

// GET /api/speaking/audio/<session>?question=p1-1: a recorded test answer. Only the person who said it can listen.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await actionUser(["student", "teacher", "admin"]);
  const session = user ? await getSession(id, user.id) : null;
  const audio = session ? await getAnswer(session._id, new URL(request.url).searchParams.get("question") ?? "") : null;
  if (!audio) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(audio.data.buffer), {
    headers: { "Content-Type": audio.type, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}
