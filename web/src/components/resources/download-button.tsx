"use client";

import Link from "next/link";
import { Download, LogIn } from "lucide-react";
import { useSession } from "@/lib/auth/auth-client";
import { cn } from "@/lib/utils";

type Props = {
  slug: string;
  title: string;
  /** Only "Download" on phones, where the reader's bar is narrow. */
  compact?: boolean;
  className?: string;
};

/** Downloads the PDF, or goes to the login page first. The server checks the login again. */
export function DownloadButton({ slug, title, compact, className }: Props) {
  const { data: session, isPending } = useSession();
  const style = cn(
    "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold outline-none transition-[filter,background-color] focus-visible:ring-3 focus-visible:ring-ring",
    className,
  );
  if (!session && !isPending) {
    return (
      <Link href={`/login?next=${encodeURIComponent(`/free-resources/${slug}`)}`} aria-label={`Log in to download ${title}`} className={style}>
        <LogIn aria-hidden className="size-4" />
        {compact ? <><span className="sm:hidden">Download</span><span className="hidden sm:inline">Log in to download</span></> : "Log in to download"}
      </Link>
    );
  }
  return (
    <a href={`/api/books/${slug}/download`} aria-label={`Download ${title} as a PDF`} className={style}>
      <Download aria-hidden className="size-4" />
      Download PDF
    </a>
  );
}
