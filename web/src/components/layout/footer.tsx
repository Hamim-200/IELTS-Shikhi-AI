import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { NewsletterForm } from "@/components/shared/newsletter-form";
import { SocialLinks } from "@/components/shared/social-links";
import { siteConfig } from "@/config/site";
import { newsletterCopy } from "@/content/newsletter";

type FooterLink = { label: string; href: string };

const headingStyle = "font-heading text-sm font-semibold uppercase tracking-wider text-white";

// One column of footer links with a heading.
function FooterLinkColumn({ title, links }: { title: string; links: readonly FooterLink[] }) {
  return (
    <nav aria-label={title}>
      <h2 className={headingStyle}>{title}</h2>
      <ul className="mt-4 space-y-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="rounded text-sm text-white/65 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-soft-blue"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-navy text-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
                    <p className="font-accent text-xl font-medium tracking-wide text-white/80">{siteConfig.tagline}</p>
        </div>

        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.7fr]">
          <FooterLinkColumn title="Explore" links={siteConfig.nav} />
          <FooterLinkColumn
            title="Account"
            links={[siteConfig.auth.login, siteConfig.auth.register]}
          />
          <FooterLinkColumn title="Legal" links={siteConfig.legal} />
          <div>
            <h2 className={headingStyle}>Stay updated</h2>
            <p className="mt-4 text-sm text-white/65">
              {newsletterCopy.footer}
            </p>
            <div className="mt-4">
              <NewsletterForm />
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-white/60">
            © {siteConfig.copyrightYear} {siteConfig.name}. All rights reserved.
          </p>
          <SocialLinks />
        </div>

        <p className="mt-6 max-w-3xl text-xs leading-relaxed text-white/45">
          {siteConfig.disclaimer}
        </p>
      </div>
    </footer>
  );
}