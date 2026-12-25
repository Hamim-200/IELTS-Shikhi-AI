import "server-only";
import { getSession } from "@/lib/db/speaking";
import { actionUser, type Access } from "@/lib/learning/access";
import { fromOurSite, readForm, TOO_BIG } from "@/lib/security/request";

// Checks shared by the /api/speaking routes. They are routes and not server actions
// because recordings can be bigger than an action allows.

export const problem = (error: string, status: number) => Response.json({ error }, { status });

// What the browser records, and the name the AI knows it by.
const AUDIO_TYPES: Record<string, string> = { "audio/webm": "audio/webm", "audio/ogg": "audio/ogg", "audio/mp4": "audio/m4a", "audio/mpeg": "audio/mpeg" };
export const aiAudioType = (type: string) => AUDIO_TYPES[type] ?? type;

const MAX_AUDIO = 1.5 * 1024 * 1024; // about 6 minutes at the quality we record

/** The signed-in person, their session and the sent form. Or a ready error answer. */
export async function readRequest(request: Request, kind: "friend" | "test") {
  // Only our own pages may use the AI.
  if (!fromOurSite(request)) return problem("Not allowed.", 403);
  const user = await actionUser(["student", "teacher", "admin"]);
  if (!user) return problem("Please log in again.", 403);
  const form = await readForm(request, MAX_AUDIO + 100_000);
  if (form === TOO_BIG) return problem("That recording is too long.", 413);
  const session = form ? await getSession(String(form.get("session") ?? ""), user.id) : null;
  if (!form || !session || session.kind !== kind) return problem("We couldn't find this session. Go back and start again.", 404);
  return { user, session, form };
}

export async function readRecording(form: FormData) {
  const file = form.get("audio");
  if (!(file instanceof File) || !file.size) return problem("We didn't get your recording. Please try again.", 400);
  const type = file.type.split(";")[0];
  if (file.size > MAX_AUDIO) return problem("That recording is too long.", 413);
  if (!AUDIO_TYPES[type]) return problem("This browser records in a format we can't use. Please try Chrome or Edge.", 400);
  return { type, data: Buffer.from(await file.arrayBuffer()) };
}

/** Talking with the friend comes with any learning plan. Tests come with the IELTS plan. */
export const canTalk = (access: Access, topic: { free: boolean }) => topic.free || access.basic || access.ielts;
export const canTest = (access: Access, test: { free: boolean }) => test.free || access.ielts;
