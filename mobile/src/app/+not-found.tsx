import { Redirect } from "expo-router";
import { useSession } from "@/lib/session";

// Opening the app on a screen that this person can't use leads to their own first screen.
export default function NotFound() {
  const user = useSession().me?.user;
  if (!user) return <Redirect href="/welcome" />;
  return <Redirect href={user.role && user.status === "approved" ? "/" : "/waiting"} />;
}
