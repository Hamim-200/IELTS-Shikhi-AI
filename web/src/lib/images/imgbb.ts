import "server-only";

// Uploads an image to imgbb and returns its public address.
// The API key stays on the server; the browser never sees it.
export async function uploadToImgbb(file: File, name: string): Promise<string> {
  const key = process.env.IMGBB_API_KEY;
  if (!key) throw new Error("IMGBB_API_KEY is missing in .env.local");

  const body = new FormData();
  body.append("image", Buffer.from(await file.arrayBuffer()).toString("base64"));
  body.append("name", name);

  const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`, {
    method: "POST",
    body,
    cache: "no-store",
  });

  const json = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: { display_url?: string; url?: string };
  } | null;

  const url = json?.data?.display_url ?? json?.data?.url;
  if (!response.ok || !json?.success || !url) {
    throw new Error(`imgbb upload failed (${response.status})`);
  }
  return url;
}