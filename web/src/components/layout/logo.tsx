import Link from "next/link";
import { Plane } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="IELTS Shikhi AI, home"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-soft-blue focus-visible:ring-offset-2 focus-visible:ring-offset-navy",
        className,
      )}
    >
      <span className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-primary to-royal shadow-soft ring-1 ring-white/20">
        <Plane className="size-[18px] text-white" strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="font-heading text-[17px] font-bold tracking-tight text-white">
        IELTS Shikhi <span className="text-soft-blue">AI</span>
      </span>
    </Link>
  );
}