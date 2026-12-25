import { authClient } from "@/lib/auth/auth-client";

/** Makes the photo small, and leaves out hidden details that phones save in it, such as the place. */
async function cleanPhoto(file: File) {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, 640 / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(picture.width * scale));
  canvas.height = Math.max(1, Math.round(picture.height * scale));
  const pen = canvas.getContext("2d")!;
  // JPG has no see-through parts, so they become white.
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No picture"))), "image/jpeg", 0.88));
}

// Browser helper: sends the photo to our server, which stores it on imgbb
// and saves it on the signed-in user. Then the navbar picks up the new photo.
export async function uploadAvatar(file: File): Promise<{ ok: true; image: string } | { ok: false; error: string }> {
  const photo = await cleanPhoto(file).catch(() => null);
  if (!photo) return { ok: false, error: "We couldn't read this photo. Please try another one." };
  const body = new FormData();
  body.append("image", photo, "photo.jpg");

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