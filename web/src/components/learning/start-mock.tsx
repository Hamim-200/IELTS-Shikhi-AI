"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { startMockAction } from "@/app/dashboard/learning-actions";
import { button } from "@/components/learning/ui";

export function StartMock({ mockId }: { mockId: string }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <button
      type="button"
      disabled={pending}
      className={button}
      onClick={() =>
        start(async () => {
          const result = await startMockAction(mockId).catch(() => ({ ok: false as const, error: "Couldn't start the test. Please try again." }));
          if (result.ok) router.push(`/dashboard/mock-tests/take/${result.id}`);
          else toast.error(result.error);
        })
      }
    >
      {pending ? "Opening…" : "Start test"}
    </button>
  );
}
