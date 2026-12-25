import "server-only";
import { sendEmail } from "@/lib/email/mailer";

// The "choose a new password" email.
export async function sendResetEmail(to: string, token: string) {
  const site = (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const link = `${site}/reset-password?token=${encodeURIComponent(token)}`;
  const text = [
    "Hi,",
    "",
    "Someone asked for a new password for your IELTS Shikhi AI account. Open this link to choose one. It works once, for 1 hour:",
    "",
    link,
    "",
    "If it wasn't you, ignore this email. Your password stays the same.",
    "",
    "IELTS Shikhi AI",
  ].join("\n");
  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:32px 12px;background:#f5f7fc;font-family:Inter,Segoe UI,Arial,sans-serif;color:#17233d;">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dde3f0;">
      <div style="background:#101c3d;padding:28px 32px;color:#ffffff;">
        <p style="margin:0;font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#7895e8;font-weight:600;">IELTS Shikhi AI</p>
        <h1 style="margin:10px 0 0;font-size:24px;line-height:1.3;font-weight:800;">Choose a new password</h1>
      </div>
      <div style="padding:28px 32px;font-size:15px;line-height:1.6;">
        <p style="margin:0 0 22px;">Someone asked for a new password for your account. The button works once, for 1 hour.</p>
        <a href="${link}" style="display:inline-block;background:#3158c8;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px;">Choose a new password</a>
        <p style="margin:24px 0 0;font-size:13px;color:#56657a;">If it wasn't you, ignore this email. Your password stays the same.</p>
      </div>
    </div>
  </body>
</html>`;
  await sendEmail({ to, subject: "Choose a new password for IELTS Shikhi AI", html, text });
}
