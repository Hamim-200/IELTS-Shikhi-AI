import type { ReactNode } from "react";

/** The frame of the public newsletter pages: a letter with an air mail edge. */
export function LetterPage({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <main id="main-content" className="flex-1 bg-background">
      <header className="bg-navy pb-28 pt-28 text-white sm:pt-32">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
          {description && <p className="mt-3 text-white/70">{description}</p>}
        </div>
      </header>
      <div className="mx-auto -mt-20 max-w-2xl px-4 pb-16 sm:px-6">
        <div className="rounded-2xl bg-[repeating-linear-gradient(135deg,var(--color-royal)_0_16px,white_16px_28px,var(--color-destructive)_28px_44px,white_44px_56px)] p-2.5 shadow-lift">
          <div className="rounded-lg bg-card p-6 text-card-foreground sm:p-8">{children}</div>
        </div>
      </div>
    </main>
  );
}
