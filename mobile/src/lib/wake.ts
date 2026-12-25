import { fetch } from "expo/fetch";

// Only for a website running on a computer with "npm run dev". It prepares each address the first time
// it's opened, and on a slow disk that takes a minute or more. So the app first asks each part of the
// website for something harmless and waits for any answer. Then no form is ever sent twice.

const PARTS: [prefix: string, address: string][] = [
  ["/api/auth", "/api/auth/ok"],
  ["/api/mobile/act", "/api/mobile/act/ready"],
  ["/api/mobile/submit", "/api/mobile/submit"],
  ["/api/mobile", "/api/mobile/config"],
  ["/api/profile/avatar", "/api/profile/avatar"],
  ["/api/chat", "/api/chat"],
];
const TRIES = 4;
const TRY_MS = 45_000; // Below 60 seconds, where iPhones give up by themselves.

const awake = new Map<string, Promise<void>>();

export const isDevSite = (site: string) => site.startsWith("http://");

async function knock(url: string) {
  for (let left = TRIES; ; left--) {
    const started = Date.now();
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), TRY_MS);
    try {
      await fetch(url, { credentials: "omit", signal: stop.signal });
      return;
    } catch (error) {
      // A quick "no" means that nothing runs there. A slow one means it's still getting ready.
      if (left <= 1 || Date.now() - started < 5_000) throw error;
    } finally {
      clearTimeout(timer);
    }
  }
}

/** Resolves when the part of the website behind this path answers. Does nothing for the real, online website. */
export async function wake(site: string, path: string) {
  const part = PARTS.find(([prefix]) => path.startsWith(prefix));
  if (!part || !isDevSite(site)) return;
  const url = site + part[1];
  let ready = awake.get(url);
  if (!ready) {
    ready = knock(url);
    awake.set(url, ready);
    ready.catch(() => awake.delete(url));
  }
  await ready;
}

/** Starts early, while the person still types. */
export function wakeEarly(site: string) {
  for (const path of ["/api/auth", "/api/mobile", "/api/mobile/act"]) wake(site, path).catch(() => {}); // The real request reports it.
}
