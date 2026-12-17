import Link from "next/link";
import { Plane } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

// Logo for the dashboard sidebar. Its text follows the theme (dark on light, light on dark),
// unlike the site Logo, which is always white for the navy navbar.
// When the sidebar is folded, only the plane mark shows.
export function DashboardBrand({ onNavigate, compact = false }: { onNavigate?: () => void; compact?: boolean }) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      aria-label={compact ? `${siteConfig.name} home` : undefined}
      className="flex items-center gap-2.5 rounded-lg font-heading text-lg font-bold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-[#3158c8] to-royal text-white shadow-card">
        <Plane aria-hidden="true" className="size-[18px]" />
      </span>
      <span className={cn("whitespace-nowrap", compact && "sr-only")}>{siteConfig.name}</span>
    </Link>
  );
}
