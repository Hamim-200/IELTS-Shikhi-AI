import "server-only";

// Checks shared by the routes that accept data from the browser or the mobile app.

/** False when another website sent this request. The mobile app sends no origin. */
export function fromOurSite(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  return URL.canParse(origin) && new URL(origin).host === host;
}

/** The visitor's address, for limits. The hosting service sets these headers. */
export function visitorAddress(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (forwarded || request.headers.get("x-real-ip") || "local").slice(0, 64);
}

export const TOO_BIG = "too-big";

/** Reads the request, but stops as soon as it gets bigger than allowed. The size a sender claims can't be trusted. */
export async function readBody(request: Request, maxBytes: number): Promise<Uint8Array<ArrayBuffer> | typeof TOO_BIG> {
  if (Number(request.headers.get("content-length") ?? 0) > maxBytes) return TOO_BIG;
  const reader = request.body?.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBytes) {
      await reader.cancel().catch(() => {});
      return TOO_BIG;
    }
    parts.push(value);
  }
  const body = new Uint8Array(size);
  let at = 0;
  for (const part of parts) {
    body.set(part, at);
    at += part.length;
  }
  return body;
}

/** The sent form, null when it can't be read, or TOO_BIG. */
export async function readForm(request: Request, maxBytes: number): Promise<FormData | null | typeof TOO_BIG> {
  const body = await readBody(request, maxBytes);
  if (body === TOO_BIG) return TOO_BIG;
  return new Response(body, { headers: { "Content-Type": request.headers.get("content-type") ?? "" } }).formData().catch(() => null);
}

/** The sent JSON, null when it can't be read, or TOO_BIG. */
export async function readJson(request: Request, maxBytes: number): Promise<unknown> {
  const body = await readBody(request, maxBytes);
  if (body === TOO_BIG) return TOO_BIG;
  try {
    return JSON.parse(new TextDecoder().decode(body));
  } catch {
    return null;
  }
}
