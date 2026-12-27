import { redirect } from "next/navigation";

// Old address of the removed challenge game. This file can be deleted.
export default function OldPage() {
  redirect("/games/word-guess");
}
