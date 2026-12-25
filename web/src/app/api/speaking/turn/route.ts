import { getTopic } from "@/content/learning/speaking";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { talkWithFriend } from "@/lib/ai/speaking";
import { addTurn } from "@/lib/db/speaking";
import { aiAudioType, problem, readRecording, readRequest } from "@/lib/speaking/request";
import { EXPLAIN, type Explain } from "@/lib/speaking/types";

// POST /api/speaking/turn: the learner says something, the AI friend listens and answers.
// The recording itself isn't kept.

const MAX_TURNS = 40;

/** The talk page calls this when it opens, so the route is ready before the learner speaks. */
export const GET = () => new Response(null, { status: 204 });

export async function POST(request: Request) {
  const input = await readRequest(request, "friend");
  if (input instanceof Response) return input;
  const { user, session, form } = input;
  const topic = getTopic(session.topicId);
  if (!topic || session.finishedAt) return problem("This talk is finished. Start a new one.", 409);
  if (session.turns.length >= MAX_TURNS) return problem("What a long talk! Finish this one to see your corrections, then start a new one.", 409);
  const recording = await readRecording(form);
  if (recording instanceof Response) return recording;
  if (!(await checkRateLimit(`speaking-turn-${user.id}`, 80, 3_600_000))) return problem("You've talked a lot this hour. Take a short break and come back.", 429);

  const wanted = String(form.get("explain")) as Explain;
  const explain = EXPLAIN.includes(wanted) ? wanted : session.explain;
  const reply = await talkWithFriend({
    scene: topic.scene,
    opening: topic.opening,
    turns: session.turns,
    explain,
    recording: { mimeType: aiAudioType(recording.type), data: recording.data.toString("base64") },
  });
  if (!reply.ok) return problem(reply.error, 502);
  // Nothing understood: the friend asks again, and it doesn't count as a turn.
  if (!reply.data.heard) return Response.json({ turn: reply.data, index: null });
  if (!(await addTurn(session, reply.data, explain))) return problem("This talk is open in another window. Reload the page.", 409);
  return Response.json({ turn: reply.data, index: session.turns.length });
}
