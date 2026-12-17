import type { Metadata } from "next";
import { LegalPage } from "@/components/shared/legal-page";
import { refundPolicy } from "@/content/legal/refund";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: refundPolicy.description,
  // Draft text: keep it out of search engines until a lawyer has reviewed it.
  robots: { index: false, follow: false },
};

export default function RefundPage() {
  return <LegalPage document={refundPolicy} />;
}