import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon-page";

export const metadata: Metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <ComingSoonPage
      feature="Registration"
      message="Accounts are part of the next development phase. For now, you can explore the homepage."
    />
  );
}