import type { ReactNode } from "react";
import { AuthShowcase } from "@/components/auth/auth-showcase";

type Props = {
    children: ReactNode;
    /** Small label above the title, for example "Welcome back". */
    eyebrow: string;
    title: string;
    /** A line under the title, usually a link to the other auth page. */
    description?: ReactNode;
};

// Full-page split layout for register, login and complete-profile:
// the form on the left, the picture panel on the right (1024px and up).
// The navbar and footer come from app/layout.tsx.
export function AuthShell({ children, eyebrow, title, description }: Props) {
    return (
        <main
            id="main-content"
            className="relative flex-1 overflow-hidden bg-navy px-3 pb-14 pt-24 sm:px-6 sm:pb-20 sm:pt-28"
        >
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(55%_40%_at_50%_0%,rgba(49,88,200,0.35),transparent_70%)]"
            />

            <div className="relative mx-auto grid max-w-6xl overflow-hidden rounded-3xl bg-card shadow-lift ring-1 ring-white/10 lg:grid-cols-[1.08fr_1fr]">
                <div className="flex flex-col justify-center px-5 py-8 sm:px-10 sm:py-12 lg:px-12">
                    <div className="mx-auto w-full max-w-xl">
                        <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-secondary-foreground">
                            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
                            {eyebrow}
                        </p>
                        <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                            {title}
                        </h1>
                        {description && <div className="mt-2 text-sm text-muted-foreground">{description}</div>}
                        <div className="mt-8">{children}</div>
                    </div>
                </div>

                <AuthShowcase />
            </div>
        </main>
    );
}