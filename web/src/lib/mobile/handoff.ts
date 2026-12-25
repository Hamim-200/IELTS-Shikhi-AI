import "server-only";
import { createHash, createHmac, randomBytes } from "node:crypto";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db/mongodb";

// Passing a sign-in between the app and a browser.

const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");

// ---------- Google: from the phone's browser to the app ----------

// Google only signs people in inside a real browser. That browser gets a code that works once, for two minutes.
// Only the app that started the sign-in can use it, because only that app knows the text behind "challenge".

export const CHALLENGE_COOKIE = "ielts-app-challenge";
export const isChallenge = (value: unknown): value is string => typeof value === "string" && /^[a-f0-9]{64}$/.test(value);

type CodeDoc = { _id: string; challenge: string; token: string; expiresAt: Date };
const codes = () => db.collection<CodeDoc>("app_sign_in_codes");

export async function createCode(challenge: string, token: string) {
  // MongoDB deletes old codes itself.
  await codes().createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  const code = randomBytes(32).toString("hex");
  await codes().insertOne({ _id: sha256(code), challenge, token, expiresAt: new Date(Date.now() + 120_000) });
  return code;
}
export async function redeemCode(code: unknown, verifier: unknown): Promise<{ ok: true; token: string } | { ok: false; error: string }> {
  const doc = await codes().findOneAndDelete({ _id: sha256(String(code)), challenge: sha256(String(verifier)), expiresAt: { $gt: new Date() } });
  return doc ? { ok: true, token: doc.token } : { ok: false, error: "Google sign-in took too long. Please try again." };
}

// ---------- From the app to a page of the website ----------

/** The website's login cookie for this session, exactly as Better Auth sets it. */
export async function sessionCookie(token: string) {
  const { authCookies, secret } = await auth.$context;
  const { name, attributes } = authCookies.sessionToken;
  const value = `${token}.${createHmac("sha256", secret).update(token).digest("base64")}`;
  return { name, value, path: attributes.path ?? "/", httpOnly: true, secure: attributes.secure ?? false, sameSite: "lax" as const, maxAge: attributes.maxAge };
}
