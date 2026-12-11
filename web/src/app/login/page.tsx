import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon-page";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <ComingSoonPage
      feature="Log in"
      message="Accounts are part of the next development phase. For now, you can explore the homepage."
    />
  );
}