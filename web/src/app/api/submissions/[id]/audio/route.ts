import { canReview, getSubmission, getSubmissionAudio } from "@/lib/db/classroom";
import { actionUser } from "@/lib/learning/access";

// A student's recording. Only the student, a teacher who may review it, and the admin can listen.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await actionUser(["student", "teacher", "admin"]);
  const submission = user ? await getSubmission(id) : null;
  if (!user || !submission || (submission.userId !== user.id && !(await canReview(user, submission)))) return new Response("Not found", { status: 404 });
  const audio = await getSubmissionAudio(id);
  if (!audio) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(audio.data.buffer), {
    headers: { "Content-Type": audio.type, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}
