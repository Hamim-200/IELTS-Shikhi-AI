import "server-only";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import type { ChatMessage } from "@/lib/ai/types";

// The only file that talks to the AI company.
// To switch to another provider later, rewrite streamChatReply() and generateJson() here; nothing else changes.

// Gemini 3.5 Flash: fast, good at grammar, and on Google's free tier.
// To try another model, set GEMINI_MODEL in .env.local (for example gemini-flash-latest).
const DEFAULT_MODEL = "gemini-3.5-flash";

// Backup model, used when the main one is overloaded or out of free quota.
// Change it with GEMINI_FALLBACK_MODEL in .env.local.
const DEFAULT_FALLBACK_MODEL = "gemini-3.1-flash-lite";

// How many times to try each model, and how long to wait between tries.
const TRIES_PER_MODEL = [3, 2];
const WAIT_MS = [800, 2000];

let client: GoogleGenAI | null = null;

export function isAiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY);
}

function getClient() {
  if (!client) {
    client = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      // The newest models and settings are only on the v1beta API, not v1.
      httpOptions: { apiVersion: "v1beta" },
    });
  }
  return client;
}

type StreamOptions = {
  system: string;
  messages: ChatMessage[];
  signal?: AbortSignal;
};

// Speed vs. depth: quick questions get almost no "thinking time", so the first
// words appear fast. Essays, band questions and long answers get more thinking,
// so the feedback is careful.
const DEEP_WORDS = /essay|task\s*[12]|band|feedback|evaluate|assess|score|mark my|check my (writing|essay|answer|letter)|paragraph|letter|speaking part|cue card/i;

function pickThinkingLevel(messages: ChatMessage[]) {
  const last = messages.at(-1)?.content ?? "";
  if (last.length > 600 || (last.length > 120 && DEEP_WORDS.test(last))) return ThinkingLevel.MEDIUM;
  if (DEEP_WORDS.test(last)) return ThinkingLevel.LOW;
  return ThinkingLevel.MINIMAL;
}

function statusOf(error: unknown) {
  return (error as { status?: number })?.status;
}

/** Busy or broken on Google's side: worth trying again. */
const isTemporary = (status?: number) => status === 500 || status === 503 || status === 504;

function wait(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    }, { once: true });
  });
}

/**
 * Runs one Gemini call with retries and the backup model:
 * busy (500/503/504) → wait and try the same model again; still busy, out of quota (429)
 * or model not found (404) → try the backup model. A wrong key or bad request stops at once.
 */
async function withRetry<T>(
  run: (model: string, withThinking: boolean) => Promise<T>,
  signal?: AbortSignal,
): Promise<T> {
  const main = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const backup = process.env.GEMINI_FALLBACK_MODEL || DEFAULT_FALLBACK_MODEL;
  const models = backup && backup !== main ? [main, backup] : [main];
  let lastError: unknown;

  for (const [m, model] of models.entries()) {
    let withThinking = true;
    const tries = TRIES_PER_MODEL[m] ?? 1;

    for (let attempt = 0; attempt < tries; attempt++) {
      try {
        const result = await run(model, withThinking);
        if (m > 0) console.warn(`[ai] Main model busy, answered with backup model ${model}.`);
        return result;
      } catch (error) {
        lastError = error;
        const status = statusOf(error);

        // Some models don't accept a thinking level. Ask the same model again without it.
        if (status === 400 && withThinking) {
          withThinking = false;
          attempt--;
          continue;
        }
        // Overloaded: wait a moment and try the same model again.
        if (isTemporary(status) && attempt < tries - 1) {
          console.warn(`[ai] ${model} busy (${status}), trying again…`);
          await wait(WAIT_MS[attempt] ?? 2000, signal);
          continue;
        }
        // Still busy, out of quota or model not found: move on to the backup model.
        if (isTemporary(status) || status === 429 || status === 404) break;
        // Anything else (wrong key, bad request): stop and report it.
        throw error;
      }
    }
  }
  throw lastError;
}

/** Streams the AI's reply as small pieces of text (used by the chat helper). */
export async function* streamChatReply({ system, messages, signal }: StreamOptions): AsyncGenerator<string> {
  const stream = await withRetry(
    (model, withThinking) =>
      getClient().models.generateContentStream({
        model,
        contents: messages.map((message) => ({
          role: message.role === "assistant" ? "model" : "user",
          parts: [{ text: message.content }],
        })),
        config: {
          systemInstruction: system,
          temperature: 0.4,
          maxOutputTokens: 4096,
          ...(withThinking && { thinkingConfig: { thinkingLevel: pickThinkingLevel(messages) } }),
          abortSignal: signal,
        },
      }),
    signal,
  );

  for await (const chunk of stream) {
    const text = chunk.text;
    if (text) yield text;
  }
}

type JsonOptions = {
  system: string;
  prompt: string;
  /** JSON Schema the answer must follow. */
  schema: unknown;
  signal?: AbortSignal;
};

/** Asks for one answer as JSON (used by the typing game's writing review). Returns the raw JSON text. */
export async function generateJson({ system, prompt, schema, signal }: JsonOptions): Promise<string> {
  const response = await withRetry(
    (model) =>
      getClient().models.generateContent({
        model,
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        config: {
          systemInstruction: system,
          temperature: 0.3,
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
          responseJsonSchema: schema,
          abortSignal: signal,
        },
      }),
    signal,
  );
  return response.text ?? "";
}
