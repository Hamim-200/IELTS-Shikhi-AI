import { SocialIcon } from "@/components/shared/social-icon";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

// Row of social media icon links. The links come from the site config.
export function SocialLinks({ className }: { className?: string }) {
  return (
    <ul className={cn("flex items-center gap-1", className)}>
      {siteConfig.social.map((item) => (
        <li key={item.id}>
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${item.label} (opens in a new tab)`}
            className="grid size-10 place-items-center rounded-full text-white/70 outline-none transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-soft-blue"
          >
            <SocialIcon id={item.id} className="size-[18px]" />
          </a>
        </li>
      ))}
    </ul>
  );
}