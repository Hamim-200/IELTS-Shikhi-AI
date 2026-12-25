import { z } from "zod";
import { PUBLIC_ROLES } from "@/lib/auth/roles";

// Shared rules for the auth forms. The browser uses them for instant messages,
// and the server checks the same rules again, because the browser can't be trusted.

export const nameSchema = z
  .string()
  .trim()
  .min(2, "Please enter your full name.")
  .max(80, "Name is too long.");

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9][0-9\s-]{6,18}[0-9]$/, "Enter a valid contact number, for example 01712345678.");

export const institutionSchema = z
  .string()
  .trim()
  .min(2, "Please enter your institution name.")
  .max(120, "Institution name is too long.");

// Only the places our photos really come from. Another address could be used to follow visitors.
export const photoSchema = z.string().max(500).refine((value) => URL.canParse(value) && /^https:\/\/([a-z0-9-]+\.)*(ibb\.co|googleusercontent\.com)$/.test(new URL(value).origin));

export const roleSchema = z.enum(PUBLIC_ROLES, { message: "Choose Student or Teacher." });

// Profile photos: JPG, PNG or WebP, up to 2 MB. Checked in the browser and again on the server.
export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

export function avatarProblem(file: { type: string; size: number }): string | null {
  if (!(AVATAR_TYPES as readonly string[]).includes(file.type)) return "Use a JPG, PNG or WebP image.";
  if (file.size > AVATAR_MAX_BYTES) return "The photo must be 2 MB or smaller.";
  return null;
}

const emailSchema = z.email("Enter a valid email address.").trim().toLowerCase();

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(128, "Password is too long.")
  .regex(/[A-Za-z]/, "Use at least one letter.")
  .regex(/[0-9]/, "Use at least one number.");

const acceptTermsSchema = z.boolean().refine((value) => value, {
  message: "Please agree to the Terms, Refund Policy and Privacy Policy.",
});

export const registerSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    institution: institutionSchema,
    role: roleSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password."),
    acceptTerms: acceptTermsSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z
  .object({ password: passwordSchema, confirmPassword: z.string().min(1, "Please confirm your password.") })
  .refine((data) => data.password === data.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match." });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Please enter your password."),
});

// After "Continue with Google": Google gives name, email and photo, we ask for the rest.
export const completeProfileSchema = z.object({
  role: roleSchema,
  phone: phoneSchema,
  institution: institutionSchema,
  acceptTerms: acceptTermsSchema,
});

// Edit profile. Email and role can't be changed here.
export const profileSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
  institution: institutionSchema,
});

// The admin has no contact number or institution, so those are optional for them.
export const adminProfileSchema = profileSchema.extend({
  phone: phoneSchema.optional(),
  institution: institutionSchema.optional(),
});

export type RegisterValues = z.infer<typeof registerSchema>;
export type LoginValues = z.infer<typeof loginSchema>;
export type CompleteProfileValues = z.infer<typeof completeProfileSchema>;
export type ProfileValues = z.infer<typeof profileSchema>;