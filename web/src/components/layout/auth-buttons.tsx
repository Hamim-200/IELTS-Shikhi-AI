import Link from "next/link";
import { LogIn, UserPlus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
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

// The Log in and Register buttons. One component, used in the navbar and the mobile menu.
export function AuthButtons({ size = "sm", onNavigate, className }: Props) {
  const { login, register } = siteConfig.auth;
  const large = size === "lg";

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Link
        href={login.href}
        onClick={onNavigate}
        className={cn(
          buttonVariants({ variant: large ? "outline" : "ghost", size }),
          "rounded-full text-white hover:bg-white/10 hover:text-white",
          large ? "border-white/20 bg-white/5" : "px-4",
        )}
      >
        <LogIn className="size-4" aria-hidden="true" />
        {login.label}
      </Link>
      <Link
        href={register.href}
        onClick={onNavigate}
        className={cn(
          buttonVariants({ size }),
          "rounded-full bg-white font-semibold text-navy hover:bg-white/90",
          !large && "px-4",
        )}
      >
        <UserPlus className="size-4" aria-hidden="true" />
        {register.label}
      </Link>
    </div>
  );
}