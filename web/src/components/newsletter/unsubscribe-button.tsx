"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { button } from "@/components/learning/ui";

export function UnsubscribeButton({ token }: { token: string }) {
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();
  const run = () =>
    start(async () => {
      const response = await fetch(`/api/newsletter/unsubscribe?t=${encodeURIComponent(token)}`, { method: "POST" }).catch(() => null);
      setFailed(!response?.ok);
      if (response?.ok) router.refresh();
    });
  return (
    <>
      <button type="button" disabled={pending} onClick={run} className={button}>{pending ? "Unsubscribing…" : "Unsubscribe"}</button>
      {failed && <p role="alert" className="mt-3 text-sm font-medium text-destructive">That didn&apos;t work. Please try again.</p>}
    </>
  );
}
