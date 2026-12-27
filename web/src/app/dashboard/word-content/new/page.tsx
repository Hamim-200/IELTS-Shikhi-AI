import { redirect } from "next/navigation";

// This page moved to Game materials. Old links still work.
export default function MovedPage() {
  redirect("/dashboard/game-materials/word-guess/new");
}
