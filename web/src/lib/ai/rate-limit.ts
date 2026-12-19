import "server-only";

// A simple "max N messages per X minutes" limit per visitor, kept in server memory.
// Good enough for one server. If the site later runs on many servers,
// move this to the database so all servers share the count.

const hits = new Map<string, number[]>();

export function checkRateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);

  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }

  recent.push(now);
  hits.set(key, recent);

  // Clean up old visitors now and then so the map doesn't grow forever.
  if (hits.size > 5000) {
    for (const [k, times] of hits) {
      if (times.every((time) => now - time >= windowMs)) hits.delete(k);
    }
  }
  return true;
}
