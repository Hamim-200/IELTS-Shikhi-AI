import "server-only";
import { Resend } from "resend";

// Sends emails through Resend. The key stays on the server.
let client: Resend | null = null;

function getClient() {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is missing in .env.local");
  client ??= new Resend(key);
  return client;
}

export async function sendEmail(options: { to: string; subject: string; html: string; text: string }) {
  const from = process.env.EMAIL_FROM;
  if (!from) throw new Error("EMAIL_FROM is missing in .env.local");
  const { error } = await getClient().emails.send({ from, ...options });
  if (error) throw new Error(`Resend: ${error.message}`);
}