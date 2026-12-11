import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import type { LegalDocument } from "@/types/legal";

// Page template for legal documents. The text itself lives in src/content/legal.
export function LegalPage({ document }: { document: LegalDocument }) {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <header className="bg-navy pb-12 pt-28 text-white sm:pb-14 sm:pt-32">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
              {document.title}
            </h1>
            <p className="mt-3 text-white/70">{document.description}</p>
            <p className="mt-2 text-sm text-white/50">Last updated: {document.lastUpdated}</p>
          </div>
        </header>

        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
          <p className="rounded-xl border border-highlight/40 bg-highlight/10 p-4 text-sm text-foreground">
            <strong>Draft:</strong> this is demonstration text for development. It is not legal
            advice and must be reviewed by a qualified lawyer before the platform launches.
          </p>

          <div className="mt-10 space-y-10">
            {document.sections.map((section) => (
              <section key={section.id} aria-labelledby={section.id}>
                <h2 id={section.id} className="font-heading text-xl font-semibold text-foreground">
                  {section.title}
                </h2>
                {section.paragraphs?.map((text) => (
                  <p key={text} className="mt-3 leading-relaxed text-muted-foreground">
                    {text}
                  </p>
                ))}
                {section.list && (
                  <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground marker:text-primary">
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}