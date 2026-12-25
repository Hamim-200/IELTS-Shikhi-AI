import { GET as getAudio } from "@/app/api/submissions/[id]/audio/route";

// GET /api/mobile/audio/<id>: the same as /api/submissions/<id>/audio, which checks who may listen.
// iPhones only play sound that they can load in parts, so this one also answers "bytes=0-1".

export async function GET(request: Request, context: RouteContext<"/api/mobile/audio/[id]">) {
  const response = await getAudio(request, context);
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (!response.ok) return response;
  const headers = new Headers(response.headers);
  headers.set("Accept-Ranges", "bytes");
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (!range) return new Response(bytes, { headers });
  const start = Number(range[1]);
  const end = Math.min(range[2] ? Number(range[2]) : bytes.length - 1, bytes.length - 1);
  headers.set("Content-Range", start > end ? `bytes */${bytes.length}` : `bytes ${start}-${end}/${bytes.length}`);
  return start > end ? new Response(null, { status: 416, headers }) : new Response(bytes.slice(start, end + 1), { status: 206, headers });
}
