// Roles and account statuses, shared by the server and the browser.
// Admin is never chosen by the public: the only admin account comes from .env.local.

export const PUBLIC_ROLES = ["student", "teacher"] as const;
export const ROLES = [...PUBLIC_ROLES, "admin"] as const;
export const ACCOUNT_STATUSES = ["pending", "approved", "rejected"] as const;

export type PublicRole = (typeof PUBLIC_ROLES)[number];
export type Role = (typeof ROLES)[number];
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const roleLabels: Record<Role, string> = {
  student: "Student",
  teacher: "Teacher",
  admin: "Admin",
};

export function isPublicRole(value: unknown): value is PublicRole {
  return typeof value === "string" && (PUBLIC_ROLES as readonly string[]).includes(value);
}