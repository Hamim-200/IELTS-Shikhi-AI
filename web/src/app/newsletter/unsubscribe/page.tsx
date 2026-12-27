import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { LetterPage } from "@/components/newsletter/letter-page";
import { UnsubscribeButton } from "@/components/newsletter/unsubscribe-button";
import { subscriberByToken } from "@/lib/db/newsletter";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false, follow: false }, referrer: "no-referrer" };

type Props = { searchParams: Promise<{ t?: string | string[] }> };

async function Content({ searchParams }: Props) {
  await connection(); // reads the database for each visit
  const { t } = await searchParams;
  const token = typeof t === "string" ? t : "";
  const person = await subscriberByToken(token);
  if (person?.active) {
    return (
      <>
        <p className="mb-5 text-muted-foreground">We&apos;ll stop sending updates and offers to <strong className="break-all text-foreground">{person.email}</strong>.</p>
        <UnsubscribeButton token={token} />
      </>
    );
  }
  return (
    <div role="status">
      <h2 className="font-heading text-xl font-bold">You&apos;re not on the list</h2>
      <p className="mt-2 text-muted-foreground">
        {person ? <><strong className="break-all text-foreground">{person.email}</strong> doesn&apos;t get our updates any more. </> : "This link doesn't belong to a subscribed email. "}
        <Link href="/newsletter" className="font-semibold text-primary hover:underline">Subscribe again</Link>
      </p>
    </div>
  );
}

export default function UnsubscribePage(props: Props) {
  return (
    <LetterPage title="Unsubscribe from our emails">
      <Suspense fallback={<div className="h-24" />}>
        <Content {...props} />
      </Suspense>
    </LetterPage>
  );
}
