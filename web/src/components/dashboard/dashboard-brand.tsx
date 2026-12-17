import Link from "next/link";
import { Plane } from "lucide-react";
import { siteConfig } from "@/config/site";

// Logo for the dashboard sidebar. Its text follows the theme (dark on light, light on dark),
// unlike the site Logo, which is always white for the navy navbar.
export function DashboardBrand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      className="flex items-center gap-2.5 rounded-lg font-heading text-lg font-bold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-[#3158c8] to-royal text-white shadow-card">
        <Plane aria-hidden="true" className="size-[18px]" />
      </span>
      {siteConfig.name}
    </Link>
  );
}
