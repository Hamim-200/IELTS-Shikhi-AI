import { authClient } from "@/lib/auth/auth-client";

// Browser helper: sends the photo to our server, which stores it on imgbb
// and saves it on the signed-in user. Then the navbar picks up the new photo.
export async function uploadAvatar(file: File): Promise<{ ok: true; image: string } | { ok: false; error: string }> {
  const body = new FormData();
  body.append("image", file);

  try {
    const response = await fetch("/api/profile/avatar", { method: "POST", body });
    const json = (await response.json().catch(() => ({}))) as { image?: string; error?: string };
    if (!response.ok || !json.image) {
      return { ok: false, error: json.error ?? "The photo couldn't be uploaded." };
    }
    authClient.$store.notify("$sessionSignal");
    return { ok: true, image: json.image };
  } catch {
    return { ok: false, error: "The photo couldn't be uploaded. Check your internet connection." };
  }
}