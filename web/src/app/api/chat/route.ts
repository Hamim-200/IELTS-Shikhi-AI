import { z } from "zod";
import { CHAT_LIMITS, chatbot } from "@/content/chatbot";
import { isAiConfigured, streamChatReply } from "@/lib/ai/provider";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { buildSystemPrompt } from "@/lib/ai/system-prompt";

// POST /api/chat: the floating AI helper sends the conversation here,
// and the reply streams back as plain text, a few words at a time.

const bodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(CHAT_LIMITS.maxMessageLength * 3),
      }),
    )
    .min(1)
    .max(50),
});

function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

function visitorKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "local";
}

export async function POST(request: Request) {
  if (!isAiConfigured()) return errorResponse(chatbot.errors.notConfigured, 503);

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return errorResponse(chatbot.errors.generic, 400);

  // Keep only the last few messages, and the AI must answer a learner's message.
  const messages = parsed.data.messages.slice(-CHAT_LIMITS.maxHistory);
  while (messages.length && messages[0].role !== "user") messages.shift();
  const last = messages.at(-1);
  if (!last || last.role !== "user") return errorResponse(chatbot.errors.generic, 400);
  if (last.content.length > CHAT_LIMITS.maxMessageLength) return errorResponse(chatbot.errors.tooLong, 400);

  const allowed = checkRateLimit(
    visitorKey(request),
    CHAT_LIMITS.rateLimit,
    CHAT_LIMITS.rateWindowMinutes * 60_000,
  );
  if (!allowed) return errorResponse(chatbot.errors.busy, 429);

  const reply = streamChatReply({ system: buildSystemPrompt(), messages, signal: request.signal });

  // Wait for the first piece before answering, so a failed AI call
  // becomes a clear error message instead of an empty reply.
  let first: IteratorResult<string>;
  try {
    first = await reply.next();
  } catch (error) {
    console.error("[chat] AI request failed:", error);
    const status = (error as { status?: number })?.status;
    const busy = status === 429 || status === 500 || status === 503 || status === 504;
    return errorResponse(busy ? chatbot.errors.aiBusy : chatbot.errors.generic, 503);
  }

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        if (!first.done) controller.enqueue(encoder.encode(first.value));
        for await (const text of reply) controller.enqueue(encoder.encode(text));
      } catch (error) {
        if (!request.signal.aborted) console.error("[chat] AI stream stopped:", error);
      } finally {
        controller.close();
      }
    },
    async cancel() {
      await reply.return(undefined);
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
