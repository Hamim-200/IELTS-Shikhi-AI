"use client";

import { Toaster as Sonner } from "sonner";

// Small pop-up messages ("Profile saved", "Account approved"...).
// Show one from any client component: import { toast } from "sonner"; toast.success("Saved");
export function Toaster() {
  return (
    <Sonner
      position="top-center"
      richColors
      closeButton
      duration={4000}
      toastOptions={{ classNames: { toast: "font-sans !rounded-xl !shadow-lift", title: "!font-semibold" } }}
    />
  );
}
