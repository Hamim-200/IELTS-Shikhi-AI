"use server";

import { getSession } from "@/lib/auth/session";
import { setUserStatus } from "@/lib/db/users";
import { sendApprovalEmail } from "@/lib/email/approval-email";

/** ok: the status changed. warning: it changed, but something after it (the email) failed. */
export type ApprovalResult = { ok: boolean; message: string; warning?: boolean };

// The row shows the result and the list updates the next time the page loads,
// so the message isn't lost when the account leaves the "Pending" list.
// Every action checks again that the caller is the admin. Never trust the button alone.
async function isAdmin() {
  const session = await getSession();
  return session?.user.role === "admin";
}

export async function approveUser(userId: string): Promise<ApprovalResult> {
  if (!(await isAdmin())) return { ok: false, message: "Only the admin can do this." };

  const user = await setUserStatus(userId, "approved");
  if (!user) return { ok: false, message: "This account was already approved or doesn't exist." };

  try {
    await sendApprovalEmail(user);
    return { ok: true, message: `${user.name} is approved. We emailed ${user.email}.` };
  } catch (error) {
    console.error("Approval email failed:", error);
    return {
      ok: true,
      warning: true,
      message: `${user.name} is approved, but the email couldn't be sent. Check GMAIL_USER and GMAIL_APP_PASSWORD in .env.local.`,
    };
  }
}

export async function rejectUser(userId: string): Promise<ApprovalResult> {
  if (!(await isAdmin())) return { ok: false, message: "Only the admin can do this." };

  const user = await setUserStatus(userId, "rejected");
  if (!user) return { ok: false, message: "This account was already rejected or doesn't exist." };

  return { ok: true, message: `${user.name} is not approved.` };
}