import { getTest, testQuestions } from "@/content/learning/speaking";
import { saveAnswer } from "@/lib/db/speaking";
import { problem, readRecording, readRequest } from "@/lib/speaking/request";

// POST /api/speaking/answer: saves one spoken answer of a speaking test.
export async function POST(request: Request) {
  const input = await readRequest(request, "test");
  if (input instanceof Response) return input;
  const { session, form } = input;
  const test = getTest(session.topicId);
  const question = test && testQuestions(test).find((item) => item.id === form.get("question"));
  if (!question || session.report) return problem("This test is already finished.", 409);
  const recording = await readRecording(form);
  if (recording instanceof Response) return recording;
  await saveAnswer(session, question.id, recording);
  return Response.json({ ok: true });
}
