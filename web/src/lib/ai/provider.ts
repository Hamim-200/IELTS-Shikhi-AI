import "server-only";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import type { ChatMessage } from "@/lib/ai/types";

// The only file that talks to the AI company.
// To switch to another provider later, rewrite streamChatReply() here; nothing else changes.

// Gemini 3.5 Flash: fast, good at grammar, and on Google's free tier.
// To try another model, set GEMINI_MODEL in .env.local (for example gemini-flash-latest).
const DEFAULT_MODEL = "gemini-3.5-flash";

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

/** Streams the AI's reply as small pieces of text. */
export async function* streamChatReply({ system, messages, signal }: StreamOptions): AsyncGenerator<string> {
  const request = (withThinking: boolean) =>
    getClient().models.generateContentStream({
      model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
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
    });

  let stream;
  try {
    stream = await request(true);
  } catch (error) {
    // Some models don't accept a thinking level. Ask again without it.
    if ((error as { status?: number })?.status !== 400) throw error;
    stream = await request(false);
  }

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

/** Asks for one answer as JSON (used by the writing review). Returns the raw JSON text. */
export async function generateJson({ system, prompt, schema, signal }: JsonOptions): Promise<string> {
  const response = await getClient().models.generateContent({
    model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      systemInstruction: system,
      temperature: 0.3,
      maxOutputTokens: 4096,
      responseMimeType: "application/json",
      responseJsonSchema: schema,
      abortSignal: signal,
    },
  });
  return response.text ?? "";
}