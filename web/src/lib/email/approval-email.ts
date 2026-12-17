import "server-only";
import { sendEmail } from "@/lib/email/mailer";
import { roleLabels, type Role } from "@/lib/auth/roles";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

// "Your account is approved" email, sent when the admin approves a student or teacher.
export async function sendApprovalEmail(user: { name: string; email: string; role: Role }) {
  const siteUrl = (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const dashboardUrl = `${siteUrl}/dashboard`;
  const firstName = escapeHtml(user.name.split(" ")[0] ?? user.name);
  const role = roleLabels[user.role].toLowerCase();

  const subject = "Your IELTS Shikhi AI account is approved";

  const text = [
    `Hi ${user.name.split(" ")[0]},`,
    "",
    `Good news: our admin has approved your ${role} account on IELTS Shikhi AI. You now have access to your dashboard.`,
    "",
    `Open your dashboard: ${dashboardUrl}`,
    "",
    "If you didn't create this account, you can ignore this email.",
    "",
    "IELTS Shikhi AI",
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#f5f7fc;font-family:Inter,Segoe UI,Arial,sans-serif;color:#17233d;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f7fc;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dde3f0;">
            <tr>
              <td style="background:#101c3d;background-image:linear-gradient(135deg,#101c3d,#2449a5);padding:28px 32px;color:#ffffff;">
                <p style="margin:0;font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#7895e8;font-weight:600;">IELTS Shikhi AI</p>
                <h1 style="margin:10px 0 0;font-size:24px;line-height:1.3;font-weight:800;">Your account is approved</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px;font-size:15px;line-height:1.6;">
                <p style="margin:0 0 14px;">Hi ${firstName},</p>
                <p style="margin:0 0 22px;">Good news: our admin has approved your <strong>${role}</strong> account. You now have access to your dashboard.</p>
                <a href="${dashboardUrl}" style="display:inline-block;background:#3158c8;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px;">Open your dashboard</a>
                <p style="margin:24px 0 0;font-size:13px;color:#56657a;">If the button doesn't work, copy this address into your browser:<br><a href="${dashboardUrl}" style="color:#3158c8;">${dashboardUrl}</a></p>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px;border-top:1px solid #dde3f0;font-size:12px;color:#56657a;">
                If you didn't create this account, you can ignore this email.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  await sendEmail({ to: user.email, subject, html, text });
}