import type { Metadata } from "next";
import { LegalPage } from "@/components/shared/legal-page";
import { privacy } from "@/content/legal/privacy";

export const metadata: Metadata = {
  title: privacy.title,
  description: privacy.description,
  robots: { index: false, follow: false }, // draft text: keep out of search engines until reviewed
};

export default function PrivacyPage() {
  return <LegalPage document={privacy} />;
}