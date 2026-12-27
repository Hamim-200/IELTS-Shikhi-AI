import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

// Sends emails through your Gmail account (free, about 500 emails a day).
// Needs GMAIL_USER and GMAIL_APP_PASSWORD in .env.local. Both stay on the server.
// To switch to Resend later (with your own domain), change the import in approval-email.ts
// back to "@/lib/email/resend".
let transporter: Transporter | null = null;

export type Email = { to: string; subject: string; html: string; text: string; headers?: Record<string, string> };

function gmailLogin() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  if (!user || !pass) throw new Error("GMAIL_USER or GMAIL_APP_PASSWORD is missing in .env.local");
  return { user, pass };
}

const sender = () => `IELTS Shikhi AI <${process.env.GMAIL_USER}>`;

export const isEmailReady = () => Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);

/** The address of the site, for links in emails. */
export const siteUrl = () => (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");

function getTransporter() {
  const auth = gmailLogin();
  transporter ??= nodemailer.createTransport({ service: "gmail", auth });
  return transporter;
}

export async function sendEmail(options: Email) {
  await getTransporter().sendMail({ from: sender(), ...options });
}

/** For many emails in a row: keeps a few connections to Gmail open. Close it at the end. */
export function openBulkMailer(connections: number) {
  const pool = nodemailer.createTransport({ service: "gmail", auth: gmailLogin(), pool: true, maxConnections: connections, maxMessages: Infinity, connectionTimeout: 20_000, greetingTimeout: 20_000, socketTimeout: 40_000 });
  return { send: (email: Email) => pool.sendMail({ from: sender(), ...email }), close: () => pool.close() };
}
