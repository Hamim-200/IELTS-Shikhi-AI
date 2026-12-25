import { revalidatePath } from "next/cache";
import { getTest, testQuestions } from "@/content/learning/speaking";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { gradeSpeaking } from "@/lib/ai/speaking";
import { claimMarking, listAnswers, releaseMarking, saveReport } from "@/lib/db/speaking";
import { recordSpeaking } from "@/lib/db/typing-progress";
import { aiAudioType, problem, readRequest } from "@/lib/speaking/request";

// POST /api/speaking/grade: the AI listens to every answer of a test and writes the report.
export async function POST(request: Request) {
  const input = await readRequest(request, "test");
  if (input instanceof Response) return input;
  const { user, session } = input;
  if (session.report) return Response.json({ ok: true });
  const test = getTest(session.topicId);
  if (!test || !session.answered.length) return problem("Answer at least one question first.", 400);
  if (!(await checkRateLimit(`speaking-grade-${user.id}`, 8, 3_600_000))) return problem("You've taken many tests this hour. Your answers are saved. Try again later.", 429);
  if (!(await claimMarking(session._id))) return problem("Your test is still being marked. Wait a moment and try again.", 409);

  try {
    const recordings = await listAnswers(session._id);
    const result = await gradeSpeaking(
      testQuestions(test).map(({ id, part, text }) => {
        const audio = recordings.get(id);
        return { id, part, question: text, recording: audio ? { mimeType: aiAudioType(audio.type), data: Buffer.from(audio.data.buffer).toString("base64") } : null };
      }),
    );
    if (!result.ok) {
      await releaseMarking(session._id);
      return problem(result.error, 502);
    }
    if ((await saveReport(session._id, result.data)) && user.role === "student" && result.data.overall !== null) {
      await recordSpeaking(user.id, { id: test.id, title: test.title }, { label: "Speaking test", xp: 40 });
    }
  } catch (error) {
    await releaseMarking(session._id);
    throw error;
  }
  revalidatePath("/dashboard", "layout");
  return Response.json({ ok: true });
}
