import Link from "next/link";
import { LogIn, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

type Props = {
  /** "sm" for the navbar, "lg" for the mobile menu. */
  size?: "sm" | "lg";
  /** Called after a button is clicked (the mobile menu uses it to close itself). */
  onNavigate?: () => void;
  /** Controls layout and visibility of the wrapper. */
  className?: string;
};

const segment =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-soft-blue";

const sizes = {
  sm: "h-8 px-4 text-sm",
  lg: "h-11 px-5 text-base",
} as const;

// Log in and Register as one two-part pill: a dark pill with a light pill inside it.
// One component, used in the navbar and the mobile menu.
export function AuthButtons({ size = "sm", onNavigate, className }: Props) {
  const { login, register } = siteConfig.auth;

  return (
    <div
      role="group"
      aria-label="Account"
      className={cn("flex items-center rounded-full bg-white/[0.08] p-1 ring-1 ring-white/15", className)}
    >
      <Link
        href={login.href}
        onClick={onNavigate}
        className={cn(segment, sizes[size], "text-white/80 hover:bg-white/10 hover:text-white")}
      >
        <LogIn className="size-4" aria-hidden="true" />
        {login.label}
      </Link>
      <Link
        href={register.href}
        onClick={onNavigate}
        className={cn(segment, sizes[size], "bg-white font-semibold text-navy hover:bg-white/90")}
      >
        <UserPlus className="size-4" aria-hidden="true" />
        {register.label}
      </Link>
    </div>
  );
}