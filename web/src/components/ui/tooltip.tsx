"use client";

import type { ComponentProps, ReactNode } from "react";
import { Tooltip as TooltipPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

// Wrap a part of the page once so tooltips open quickly one after another.
export function TooltipProvider({ children }: { children: ReactNode }) {
  return (
    <TooltipPrimitive.Provider delayDuration={150} skipDelayDuration={300}>
      {children}
    </TooltipPrimitive.Provider>
  );
}

type TooltipProps = {
  label: ReactNode;
  side?: ComponentProps<typeof TooltipPrimitive.Content>["side"];
  /** Turn the tooltip off (for example when the sidebar is open and the name is already visible). */
  disabled?: boolean;
  children: ReactNode;
};

/** Shows a small label next to its child on hover or keyboard focus. The child must be one element. */
export function Tooltip({ label, side = "right", disabled, children }: TooltipProps) {
  if (disabled) return children;
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={10}
          className={cn(
            "z-[70] max-w-60 rounded-lg bg-navy px-2.5 py-1.5 text-xs font-semibold text-white shadow-lift dark:bg-white dark:text-navy",
            "data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95",
          )}
        >
          {label}
          <TooltipPrimitive.Arrow className="fill-navy dark:fill-white" />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
