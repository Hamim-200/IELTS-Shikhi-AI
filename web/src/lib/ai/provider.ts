import "server-only";
import { GoogleGenAI, Modality, ThinkingLevel, type Part } from "@google/genai";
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

export type JsonOptions = {
  system: string;
  prompt: string;
  /** JSON Schema the answer must follow. */
  schema: unknown;
  /** A photo to read, for example handwritten homework (base64). */
  image?: { mimeType: string; data: string };
  /** Recordings to listen to, each with a label the prompt can refer to (base64). */
  audio?: { label: string; mimeType: string; data: string }[];
  /** For conversation: answer quickly, with little thinking time. When the main model is busy, slow or out of quota, a backup model answers. */
  fast?: boolean;
  maxTokens?: number;
  signal?: AbortSignal;
};

<<<<<<< HEAD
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
=======
// Each model has its own free daily limit, and the main one's is small. This one's is much bigger.
// To use another one, set GEMINI_BACKUP_MODEL in .env.
const DEFAULT_BACKUP_MODEL = "gemini-3.5-flash-lite";
const FAST_TIMEOUT = 20_000; // a normal spoken answer takes a few seconds

/** "today": the daily limit is used up. "busy": too many requests this minute, or a problem at Google. */
export function aiTrouble(error: unknown): "today" | "busy" | "other" {
  const { status = 0, name = "", message = "" } = (error ?? {}) as { status?: number; name?: string; message?: string };
  if (status === 429) return /PerDay/i.test(message) ? "today" : "busy";
  return [500, 502, 503, 504].includes(status) || name === "AbortError" || name === "TimeoutError" ? "busy" : "other";
}

const resting = new Map<string, number>(); // models that are out of quota are skipped until this time, if another one is ready

/** Tries the models one after another. The first answer wins. */
async function firstAnswer<T>(models: string[], run: (model: string) => Promise<T>): Promise<T> {
  const list = [...new Set(models)];
  const ready = list.filter((model) => (resting.get(model) ?? 0) < Date.now());
  let failure: unknown;
  for (const model of ready.length ? ready : list) {
    try {
      return await run(model);
    } catch (error) {
      const why = aiTrouble(error);
      console.error(`[ai] ${model} didn't answer (${why === "today" ? "today's limit is used up" : why}):`, (error as Error)?.message);
      if ((error as { status?: number })?.status === 429) resting.set(model, Date.now() + (why === "today" ? 600_000 : 20_000));
      failure = error;
    }
  }
  throw failure;
}

/** Asks for one answer as JSON (used by the reviews, the teacher's assistant and the speaking partner). Returns the raw JSON text. */
export async function generateJson({ system, prompt, schema, image, audio = [], fast, maxTokens = 4096, signal }: JsonOptions): Promise<string> {
  const parts: Part[] = [
    ...(image ? [{ inlineData: image }] : []),
    ...audio.flatMap(({ label, mimeType, data }) => [{ text: `${label}:` }, { inlineData: { mimeType, data } }]),
    { text: prompt },
  ];
  const main = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const request = async (model: string, quick: boolean) => {
    const reply = await getClient().models.generateContent({
      model,
      contents: [{ role: "user", parts }],
      config: {
        systemInstruction: system,
        temperature: 0.3,
        maxOutputTokens: maxTokens,
        responseMimeType: "application/json",
        responseJsonSchema: schema,
        ...(quick && { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }),
        abortSignal: fast ? AbortSignal.any([AbortSignal.timeout(FAST_TIMEOUT), ...(signal ? [signal] : [])]) : signal,
      },
    });
    return reply.text ?? "";
  };
  if (fast) {
    return firstAnswer([main, process.env.GEMINI_BACKUP_MODEL || DEFAULT_BACKUP_MODEL], async (model) => {
      const text = await request(model, true).catch((error) => {
        // Some models don't accept a thinking level. Ask again without it.
        if ((error as { status?: number })?.status === 400) return request(model, false);
        throw error;
      });
      JSON.parse(text); // an empty or cut-off answer is no answer, so the next model tries
      return text;
    });
  }
  try {
    return await request(main, false);
  } catch (error) {
    // "Busy" and short server problems usually pass quickly, so try once more.
    if (![500, 503, 504].includes((error as { status?: number })?.status ?? 0)) throw error;
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return request(main, false);
  }
}

// The voice that reads text aloud. To try another one, set GEMINI_TTS_MODEL in .env.
const DEFAULT_VOICE_MODEL = "gemini-3.8-flash-lite-tts";
const BACKUP_VOICE_MODEL = "gemini-3.8-flash-tts";
const VOICE_TIMEOUT = 12_000; // then the browser's own voice reads it

/** Reads a text aloud (English, Bangla or both). Returns a WAV file. */
export async function generateSpeech(text: string, { voice, style }: { voice: string; style: string }): Promise<Buffer> {
  const abortSignal = AbortSignal.timeout(VOICE_TIMEOUT); // for both models together
  const audio = await firstAnswer([process.env.GEMINI_TTS_MODEL || DEFAULT_VOICE_MODEL, BACKUP_VOICE_MODEL], async (model) => {
    const reply = await getClient().models.generateContent({
      model,
      // The text is read word for word. How to say it goes in "style".
      contents: [{ role: "user", parts: [{ text, speechMetadata: { style } }] }],
      config: { responseModalities: [Modality.AUDIO], speechConfig: { voiceConfig: { voice } }, abortSignal },
    });
    const sound = reply.candidates?.[0]?.content?.parts?.find((part) => part.inlineData?.data)?.inlineData;
    if (!sound?.data) throw new Error("The voice model returned no audio.");
    return { mimeType: sound.mimeType, data: sound.data };
  });
  const data = Buffer.from(audio.data, "base64");
  if (data.subarray(0, 4).toString("latin1") === "RIFF") return data;
  // Some models send the bare sound (16-bit, one channel), so add the WAV header.
  const rate = Number(/rate=(\d+)/.exec(audio.mimeType ?? "")?.[1] ?? 24_000);
  const header = Buffer.alloc(44);
  header.write("RIFF", 0, "latin1");
  header.writeUInt32LE(36 + data.length, 4);
  header.write("WAVEfmt ", 8, "latin1");
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36, "latin1");
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
>>>>>>> 7912377d9aad37a22a10f34e67091465bbc174e3
}
