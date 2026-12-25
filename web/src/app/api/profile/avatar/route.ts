import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { uploadToImgbb } from "@/lib/images/imgbb";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { fromOurSite, readForm, TOO_BIG } from "@/lib/security/request";
import { AVATAR_MAX_BYTES, avatarProblem } from "@/lib/validations/auth";

/** The first bytes of a file show what it really is. Its name and type can lie. */
function isPhoto(bytes: Uint8Array) {
  const start = Buffer.from(bytes.subarray(0, 12)).toString("latin1");
  return start.startsWith("\xff\xd8\xff") || start.startsWith("\x89PNG\r\n\x1a\n") || (start.startsWith("RIFF") && start.endsWith("WEBP"));
}

// POST /api/profile/avatar with a form field "image".
// Only for signed-in users. Saves the new photo on their account.
export async function POST(request: Request) {
  if (!fromOurSite(request)) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const form = await readForm(request, AVATAR_MAX_BYTES + 100_000);
  if (form === TOO_BIG) return NextResponse.json({ error: "The photo must be 2 MB or smaller." }, { status: 413 });
  const file = form?.get("image");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose a photo to upload." }, { status: 400 });
  }

  const problem = avatarProblem(file) ?? (isPhoto(await file.bytes()) ? null : "Use a JPG, PNG or WebP image.");
  if (problem) {
    return NextResponse.json({ error: problem }, { status: 400 });
  }

  if (!(await checkRateLimit(`avatar:${session.user.id}`, 10, 3_600_000))) {
    return NextResponse.json({ error: "You've changed your photo many times. Please try again later." }, { status: 429 });
  }

  try {
    const image = await uploadToImgbb(file, `avatar-${session.user.id}`);
    await auth.api.updateUser({ headers: requestHeaders, body: { image } });
    return NextResponse.json({ image });
  } catch (error) {
    console.error("Avatar upload failed:", error);
    return NextResponse.json({ error: "The photo couldn't be uploaded. Please try again." }, { status: 502 });
  }
}