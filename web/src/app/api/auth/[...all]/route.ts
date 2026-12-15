import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth/auth";

// Better Auth answers every request under /api/auth (sign up, sign in, Google, sign out...).
export const { GET, POST } = toNextJsHandler(auth);