import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";

// Put inside <Suspense> on the login and register pages:
// someone who is already signed in goes straight to the dashboard.
export async function RedirectIfSignedIn() {
  const session = await getSession();
  if (session) redirect("/dashboard");
  return null;
}