import type { Metadata } from "next";
import { LetterPage } from "@/components/newsletter/letter-page";
import { SignupForm } from "@/components/newsletter/signup-form";
import { newsletterCopy } from "@/content/newsletter";

export const metadata: Metadata = { title: "Newsletter", description: newsletterCopy.footer };

export default function NewsletterPage() {
  return (
    <LetterPage title={newsletterCopy.title} description={newsletterCopy.description}>
      <SignupForm />
    </LetterPage>
  );
}
