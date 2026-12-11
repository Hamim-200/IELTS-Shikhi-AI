import type { Metadata } from "next";
import { LegalPage } from "@/components/shared/legal-page";
import { terms } from "@/content/legal/terms";

export const metadata: Metadata = {
  title: terms.title,
  description: terms.description,
  robots: { index: false, follow: false }, // draft text: keep out of search engines until reviewed
};

export default function TermsPage() {
  return <LegalPage document={terms} />;
}