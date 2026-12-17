import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { uploadToImgbb } from "@/lib/images/imgbb";
import { avatarProblem } from "@/lib/validations/auth";

// POST /api/profile/avatar with a form field "image".
// Only for signed-in users. Saves the new photo on their account.
export async function POST(request: Request) {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("image");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose a photo to upload." }, { status: 400 });
  }

  const problem = avatarProblem(file);
  if (problem) {
    return NextResponse.json({ error: problem }, { status: 400 });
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