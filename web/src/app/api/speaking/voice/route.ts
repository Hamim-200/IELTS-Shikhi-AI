import { createHash } from "node:crypto";
import { getTest, getTopic, testQuestions } from "@/content/learning/speaking";
import { generateSpeech, isAiConfigured } from "@/lib/ai/provider";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { getSession, getVoice, saveVoice } from "@/lib/db/speaking";
import { actionUser } from "@/lib/learning/access";
import { problem } from "@/lib/speaking/request";

// GET /api/speaking/voice?session=…&say=…: reads one line aloud.
// "say" is a turn number, "opening" or a question id, so this can only read our own lines.
// When it fails, the page uses the browser's own voice.

const VOICES = {
  friend: { voice: "Achird", style: "warm, friendly and a little slow, talking to someone who is learning English" },
  test: { voice: "Charon", style: "calm, clear and polite, like an examiner" },
};

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  if (!params.has("session")) return new Response(null, { status: 204 }); // the page is only waking this route up
  const user = await actionUser(["student", "teacher", "admin"]);
  const session = user ? await getSession(params.get("session") ?? "", user.id) : null;
  if (!user || !session) return problem("Not found.", 404);

  const say = params.get("say") ?? "";
  const test = session.kind === "test" ? getTest(session.topicId) : undefined;
  const fixed = say === "opening" ? getTopic(session.topicId)?.opening : test && testQuestions(test).find((item) => item.id === say)?.text;
  const text = fixed ?? (/^\d+$/.test(say) ? session.turns[Number(say)]?.reply : undefined);
  if (!text) return problem("Not found.", 404);

  const how = VOICES[session.kind];
  // Openings and test questions never change, so they are made once and kept.
  const key = fixed ? createHash("sha256").update(JSON.stringify([text, how, process.env.GEMINI_TTS_MODEL ?? ""])).digest("hex") : null;
  let audio: Buffer | null = key ? await getVoice(key) : null;
  if (!audio) {
    if (!isAiConfigured()) return problem("The AI voice isn't switched on.", 503);
    if (!(await checkRateLimit(`speaking-voice-${user.id}`, 150, 3_600_000))) return problem("Too many requests.", 429);
    try {
      audio = await generateSpeech(text, how);
    } catch (error) {
      console.error("[speaking-voice] request failed:", error);
      return problem("The AI voice didn't answer.", 502);
    }
    if (key) await saveVoice(key, audio);
  }
  return new Response(new Uint8Array(audio), { headers: { "Content-Type": "audio/wav", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
