import { siFacebook, siInstagram, siTiktok, siYoutube } from "simple-icons";
import type { siteConfig } from "@/config/site";

// Brand icons come from the "simple-icons" package (CC0 license).
// lucide-react no longer includes brand logos.
type SocialId = (typeof siteConfig.social)[number]["id"];

const icons: Record<SocialId, { path: string }> = {
  facebook: siFacebook,
  instagram: siInstagram,
  youtube: siYoutube,
  tiktok: siTiktok,
};

export function SocialIcon({ id, className }: { id: SocialId; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d={icons[id].path} />
    </svg>
  );
}