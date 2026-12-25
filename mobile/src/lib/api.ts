import Constants from "expo-constants";
import { fetch } from "expo/fetch";
import { storage } from "@/lib/storage";
import { isDevSite, wake, wakeEarly } from "@/lib/wake";

// Every request to the website goes through here. The app has no database keys:
// it signs in with the same account as the website and the website checks every request.

const TOKEN_KEY = "ielts-shikhi-token";
const SITE_KEY = "ielts-shikhi-site";
const TIMEOUT_MS = 30_000;

/** The website's address. While developing, it's the same computer that runs Expo, on port 3000. */
function findSiteUrl() {
  const fixed = process.env.EXPO_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (fixed) return fixed;
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  return host ? `http://${host}:3000` : "";
}
export let siteUrl = findSiteUrl();

// An app built for testing doesn't know the address yet: it asks once and remembers it.
export async function loadSite() {
  siteUrl ||= (await storage.get(SITE_KEY)) ?? "";
  wakeEarly(siteUrl);
  return siteUrl;
}
/** Checks that our website answers at this address, then keeps it. */
export async function saveSite(address: string) {
  const typed = address.trim().replace(/\/+$/, "");
  siteUrl = /^https?:\/\//i.test(typed) ? typed : `http://${typed}`;
  try {
    await get("/config");
    await storage.set(SITE_KEY, siteUrl);
  } catch (error) {
    siteUrl = "";
    throw error;
  }
}
export async function forgetSite() {
  await storage.remove(SITE_KEY);
  siteUrl = findSiteUrl();
}
/** True when the address was typed in, so it can be changed. */
export const siteWasTyped = () => siteUrl !== "" && findSiteUrl() === "";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

let token: string | null = null;
let onSignedOut = () => {};

export async function loadToken() {
  token = await storage.get(TOKEN_KEY);
  return token;
}
export async function saveToken(value: string | null) {
  token = value;
  if (value) await storage.set(TOKEN_KEY, value);
  else await storage.remove(TOKEN_KEY);
}
/** Called when the website says the session has ended. */
export function whenSignedOut(callback: () => void) {
  onSignedOut = callback;
}
export function authHeaders(): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}`, "x-ielts-app": "1" } : { "x-ielts-app": "1" };
}

const unreachable = () =>
  new ApiError(isDevSite(siteUrl) ? `The website at ${siteUrl} doesn't answer. Check that "npm run dev" is running on the computer and that the phone uses the same Wi-Fi.` : "Can't reach IELTS Shikhi AI. Check your internet and try again.", 0);

async function send(path: string, init: { method: string; headers?: Record<string, string>; body?: string | FormData; timeout?: number }) {
  const stop = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await wake(siteUrl, path);
    timer = setTimeout(() => stop.abort(), init.timeout ?? TIMEOUT_MS);
    // "omit": the token is the only sign-in, so the phone never mixes in old cookies.
    return await fetch(siteUrl + path, { method: init.method, headers: { ...authHeaders(), ...init.headers }, body: init.body, credentials: "omit", signal: stop.signal });
  } catch {
    throw unreachable();
  } finally {
    clearTimeout(timer);
  }
}

async function readJson(response: Awaited<ReturnType<typeof send>>) {
  const data = (await response.json().catch(() => null)) as Record<string, unknown> | null;
  if (response.ok && data) return data;
  if (response.status === 401 && token) {
    await saveToken(null);
    onSignedOut();
  }
  const message = data?.error ?? data?.message;
  throw new ApiError(typeof message === "string" && message ? message : "Something went wrong. Please try again.", response.status);
}

/** Reads one screen's data. */
export async function get<T>(path: string) {
  return (await readJson(await send(`/api/mobile${path}`, { method: "GET" }))) as T;
}

type Reply<T> = ({ ok: true; message?: string } & T) | { ok: false; error: string };

/** Runs one of the website's actions, for example `act("submitPractice", [setId, answers])`. */
export async function act<T = object>(name: string, args: unknown[] = [], options: { slow?: boolean } = {}) {
  const response = await send(`/api/mobile/act/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ args }),
    timeout: options.slow ? 90_000 : undefined,
  });
  const reply = (await readJson(response)) as Reply<T>;
  if (!reply.ok) throw new ApiError(reply.error, 400);
  return reply;
}

export async function upload<T>(path: string, form: FormData) {
  return (await readJson(await send(path, { method: "POST", body: form, timeout: 90_000 }))) as T;
}

/** Better Auth's own address. Sign-in sends the new token in a header. */
export async function authPost(path: string, body: unknown) {
  const response = await send(`/api/auth${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const fresh = response.headers.get("set-auth-token");
  const data = await readJson(response);
  if (fresh) await saveToken(fresh);
  return data;
}

/** Streams the AI helper's answer, a few words at a time. */
export async function chat(messages: { role: "user" | "assistant"; content: string }[], onText: (text: string) => void, signal: AbortSignal) {
  await wake(siteUrl, "/api/chat").catch(() => {
    throw unreachable();
  });
  const response = await fetch(`${siteUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ messages }),
    credentials: "omit",
    signal,
  });
  if (!response.ok || !response.body) {
    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(data?.error ?? "The AI helper isn't answering. Please try again.", response.status);
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    onText(decoder.decode(value, { stream: true }));
  }
}
