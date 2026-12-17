import Link from "next/link";
import { Home } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { UserMenu, type MenuUser } from "@/components/layout/user-menu";

// Simple top bar for the dashboard (the site navbar is hidden here).
// The full dashboard layout with a sidebar comes in Phase 5.
export function DashboardTopbar({ user }: { user: MenuUser }) {
  return (
    <div className="border-b border-white/10">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-white/70 outline-none transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-soft-blue"
          >
            <Home aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">Home</span>
          </Link>
          <UserMenu user={user} />
        </div>
      </div>
    </div>
  );
}