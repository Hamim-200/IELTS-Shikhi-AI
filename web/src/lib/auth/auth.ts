import "server-only";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { after } from "next/server";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { bearer } from "better-auth/plugins";
import { mongoClient, db } from "@/lib/db/mongodb";
import { sendResetEmail } from "@/lib/email/reset-email";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { institutionSchema, nameSchema, passwordSchema, phoneSchema, photoSchema, roleSchema } from "@/lib/validations/auth";

const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

// Fields that only the server may set. A profile update from the browser that includes them is refused.
const SERVER_ONLY_FIELDS = ["role", "status", "termsAcceptedAt", "approvedAt"] as const;

export const auth = betterAuth({
  appName: "IELTS Shikhi AI",
  database: mongodbAdapter(db, { client: mongoClient }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
    // A new password signs the account out everywhere.
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, token }) => {
      // The admin's password only changes with "npm run seed:admin", so their mailbox can't open the whole site.
      if ("role" in user && user.role === "admin") return;
      // Sent after the answer: waiting for the email would show which addresses have an account.
      after(() => sendResetEmail(user.email, token).catch((error) => console.error("Password email failed:", error)));
    },
  },

  // How often one internet address may try. Counted in the database, so it also works on hosting with many servers.
  rateLimit: {
    storage: "database",
    customRules: {
      // A whole classroom can share one address.
      "/sign-in/email": { window: 60, max: 20 },
      "/sign-up/email": { window: 60, max: 20 },
      "/request-password-reset": { window: 60, max: 5 },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const tooMany = (message: string) => new APIError("TOO_MANY_REQUESTS", { message });
      const email = String(ctx.body?.email ?? "").trim().toLowerCase().slice(0, 254);

      // Also a limit for each account, because attackers can guess from many addresses.
      if (ctx.path === "/sign-in/email" && !(await checkRateLimit(`login:${email}`, 20, 15 * 60_000))) {
        throw tooMany("Too many tries for this account. Please wait 15 minutes, or choose a new password.");
      }
      if (ctx.path === "/request-password-reset" && !(await checkRateLimit(`reset:${email}`, 3, 60 * 60_000))) {
        throw tooMany("We've already sent several emails. Check your inbox and spam folder, or try again in an hour.");
      }

      // The forms check this too, but a form can be skipped.
      const password = ctx.path === "/sign-up/email" ? ctx.body?.password : ctx.path === "/reset-password" || ctx.path === "/change-password" ? ctx.body?.newPassword : undefined;
      const checked = password === undefined ? null : passwordSchema.safeParse(password);
      if (checked && !checked.success) throw new APIError("BAD_REQUEST", { message: checked.error.issues[0].message });
    }),
  },

  // Google is switched on only when both keys are in .env.local.
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            prompt: "select_account",
          },
        }
      : {},

  user: {
    additionalFields: {
      // "student" or "teacher" from the form. Empty after Google sign-up until the
      // user finishes "Complete your profile". "admin" only comes from the seed script.
      role: { type: ["student", "teacher", "admin"], required: false, input: true },
      // Every new account waits for the admin.
      status: {
        type: ["pending", "approved", "rejected"],
        required: false,
        defaultValue: "pending",
        input: false,
      },
      phone: { type: "string", required: false, input: true },
      institution: { type: "string", required: false, input: true },
      termsAcceptedAt: { type: "date", required: false, input: false },
      approvedAt: { type: "date", required: false, input: false },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          const email = user.email.trim().toLowerCase();

          // Nobody can sign up with the admin email, by form or by Google.
          if (adminEmail && email === adminEmail) {
            throw new APIError("FORBIDDEN", { message: "This email can't be used to register." });
          }

          const data: Record<string, unknown> = { ...user, email, status: "pending" };

          if (ctx?.path === "/sign-up/email") {
            // Check the extra fields again on the server.
            const name = nameSchema.safeParse(user.name);
            if (!name.success) throw new APIError("BAD_REQUEST", { message: name.error.issues[0].message });
            data.name = name.data;
            // A photo is uploaded after this. An address from outside isn't accepted.
            data.image = null;
            const role = roleSchema.safeParse(user.role);
            const phone = phoneSchema.safeParse(user.phone);
            const institution = institutionSchema.safeParse(user.institution);
            if (!role.success || !phone.success || !institution.success) {
              throw new APIError("BAD_REQUEST", {
                message: "Please fill in your role, contact number and institution.",
              });
            }
            data.role = role.data;
            data.phone = phone.data;
            data.institution = institution.data;
            // The form can't be sent without ticking the box.
            data.termsAcceptedAt = new Date();
          } else {
            // Google sign-up: these come later, on "Complete your profile".
            data.role = null;
            data.phone = null;
            data.institution = null;
          }

          return { data: data as typeof user };
        },
      },
      update: {
        before: async (user, ctx) => {
          // Updates from the browser ("/update-user") may change name, photo,
          // phone and institution, never role or approval.
          if (ctx?.path !== "/update-user") return;

          // Better Auth merges hook results into the update, so removing a field
          // isn't enough. We refuse the whole update instead.
          if (SERVER_ONLY_FIELDS.some((field) => user[field] !== undefined)) {
            throw new APIError("FORBIDDEN", { message: "Role and approval can't be changed here." });
          }

          const data: Record<string, unknown> = { ...user };
          if (data.name !== undefined && !nameSchema.safeParse(data.name).success) {
            throw new APIError("BAD_REQUEST", { message: "Enter a name with 2 to 80 characters." });
          }
          if (data.image && !photoSchema.safeParse(data.image).success) {
            throw new APIError("BAD_REQUEST", { message: "Upload the photo from Edit profile." });
          }
          if (data.phone !== undefined && !phoneSchema.safeParse(data.phone).success) {
            throw new APIError("BAD_REQUEST", { message: "Enter a valid contact number." });
          }
          if (data.institution !== undefined && !institutionSchema.safeParse(data.institution).success) {
            throw new APIError("BAD_REQUEST", { message: "Please enter your institution name." });
          }

          return { data: data as typeof user };
        },
      },
    },
  },

  // nextCookies must stay last: it lets server actions set the login cookie.
  // bearer: the mobile app signs in with a token instead of a cookie.
  plugins: [bearer(), nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
export type AuthUser = Session["user"];
