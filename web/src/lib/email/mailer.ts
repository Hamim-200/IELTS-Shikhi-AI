import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

// Sends emails through your Gmail account (free, about 500 emails a day).
// Needs GMAIL_USER and GMAIL_APP_PASSWORD in .env.local. Both stay on the server.
// To switch to Resend later (with your own domain), change the import in approval-email.ts
// back to "@/lib/email/resend".
let transporter: Transporter | null = null;

function getTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  if (!user || !pass) throw new Error("GMAIL_USER or GMAIL_APP_PASSWORD is missing in .env.local");
  transporter ??= nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
  return transporter;
}

export async function sendEmail(options: { to: string; subject: string; html: string; text: string }) {
  const from = `IELTS Shikhi AI <${process.env.GMAIL_USER}>`;
  await getTransporter().sendMail({ from, ...options });
}