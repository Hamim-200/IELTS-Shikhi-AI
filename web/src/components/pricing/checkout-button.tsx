"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { startCheckout } from "@/app/pricing/actions";
import { pricingPage, type PlanId } from "@/content/pricing";
import { cn } from "@/lib/utils";

type Props = {
  planId: PlanId;
  /** "Renew" instead of "Checkout" when the plan is still active. */
  renew?: boolean;
  className?: string;
};

// Asks the server for a Stripe Checkout page, then goes there.
// Signed-out visitors are sent to Log in first and come back to /pricing.
export function CheckoutButton({ planId, renew, className }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      const result = await startCheckout(planId);
      if (result.ok) {
        window.location.assign(result.url);
        // Keep the spinner while the browser leaves the page.
        await new Promise(() => {});
      } else if ("login" in result) {
        router.push(result.login);
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-busy={pending}
      className={cn(
        "group/checkout inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm whitespace-nowrap font-semibold outline-none transition-all duration-200 focus-visible:ring-4 disabled:cursor-wait disabled:opacity-80",
        className,
      )}
    >
      {pending ? (
        <>
          <LoaderCircle aria-hidden className="size-4 animate-spin" />
          <span className="sr-only">{pricingPage.loadingButton}</span>
        </>
      ) : (
        <>
          {renew ? pricingPage.renewButton : pricingPage.checkoutButton}
          <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover/checkout:translate-x-0.5" />
        </>
      )}
    </button>
  );
}
