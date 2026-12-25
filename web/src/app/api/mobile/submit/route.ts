import { POST as submitWork } from "@/app/api/submissions/route";
import { fail } from "@/lib/mobile/http";
import { fromOurSite, readForm, TOO_BIG } from "@/lib/security/request";

// POST /api/mobile/submit: the same as /api/submissions, which checks everything.
// Phones record m4a sound and give it different names. The website knows it as "audio/mp4".

const M4A = /^audio\/(x-m4a|m4a|aac|mp4a-latm)$/;

export async function POST(request: Request) {
  if (!fromOurSite(request)) return fail("Not allowed.", 403);
  const form = await readForm(request, 3_500_000);
  if (form === TOO_BIG) return fail("The recording is too long.", 413);
  if (!form) return fail("Please try again.");
  const audio = form.get("audio");
  if (audio instanceof File && M4A.test(audio.type.split(";")[0])) form.set("audio", new File([audio], "answer.m4a", { type: "audio/mp4" }));
  return submitWork(new Request(request.url, { method: "POST", body: form }));
}
