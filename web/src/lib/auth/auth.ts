import "server-only";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { mongoClient, db } from "@/lib/db/mongodb";
import { institutionSchema, phoneSchema, roleSchema } from "@/lib/validations/auth";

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
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
export type AuthUser = Session["user"];