import { createSubmission } from "@/lib/db/classroom";
import { getSet } from "@/lib/db/learning";
import { actionUser, canOpenSet, getAccess } from "@/lib/learning/access";
import { countWords } from "@/lib/learning/grading";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { fromOurSite, readForm, TOO_BIG } from "@/lib/security/request";

// POST /api/submissions: a writing or speaking answer, with an optional recording.
// This is a route and not a server action because recordings can be bigger than an action allows.

const MAX_AUDIO = 3 * 1024 * 1024;
const AUDIO_TYPES = ["audio/webm", "audio/ogg", "audio/mp4", "audio/mpeg"];
const error = (message: string, status: number) => Response.json({ error: message }, { status });

export async function POST(request: Request) {
  // Only our own pages may send work.
  if (!fromOurSite(request)) return error("Not allowed.", 403);
  const user = await actionUser(["student"]);
  if (!user) return error("Only approved students can send work.", 403);

  const data = await readForm(request, MAX_AUDIO + 200_000);
  if (data === TOO_BIG) return error("The recording is too long.", 413);
  const set = await getSet(String(data?.get("setId") ?? ""));
  if (!data || !set || !set.published || set.mockOnly || (set.skill !== "writing" && set.skill !== "speaking")) return error("This task isn't available.", 404);
  if (!canOpenSet(await getAccess(user), set)) return error("This task is part of a paid plan.", 403);

  const text = String(data.get("text") ?? "").trim().slice(0, 12_000);
  const file = data.get("audio");
  let audio: { type: string; data: Buffer } | null = null;
  if (set.skill === "speaking" && file instanceof File && file.size > 0) {
    const type = file.type.split(";")[0];
    if (file.size > MAX_AUDIO) return error("The recording is too long.", 413);
    if (!AUDIO_TYPES.includes(type)) return error("This type of recording isn't supported.", 400);
    audio = { type, data: Buffer.from(await file.arrayBuffer()) };
  }
  if (!audio && countWords(text) < 10) return error("Write a longer answer first.", 400);

  if (!(await checkRateLimit(`submission:${user.id}`, 20, 3_600_000))) return error("You've sent a lot of work this hour. Please try again later.", 429);

  const id = await createSubmission({ userId: user.id, setId: set.id, title: set.title, task: set.text, skill: set.skill, text, words: countWords(text) }, audio);
  return Response.json({ id, model: set.model });
}
