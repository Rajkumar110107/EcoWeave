import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { BookOpen, ExternalLink, FileText } from "lucide-react";
import { PageFrame } from "@/components/page-frame";
import { PageHero } from "@/components/page-hero";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/student-helpers";

export const metadata: Metadata = {
  title: "Research Publications — EcoWeave Technologies",
  description: "Approved public research publications, working papers, and documented outcomes from EcoWeave Technologies.",
};

async function PublicationsList() {
  let pubs: Array<{
    id: string;
    title: string;
    authors: string;
    abstract: string;
    domain: string;
    publishedDate: Date | null;
    references: string | null;
    doi: string | null;
    externalUrl: string | null;
    fileId: string | null;
  }> = [];

  if (process.env.DATABASE_URL) {
    try {
      pubs = await prisma.researchPublication.findMany({
        where: { isPublic: true },
        orderBy: [{ publishedDate: "desc" }, { createdAt: "desc" }],
      });
    } catch {
      pubs = [];
    }
  }

  if (pubs.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
        <BookOpen className="mx-auto h-7 w-7 text-primary/70" />
        <h2 className="mt-4 font-serif text-[1.6rem] font-semibold text-espresso">
          No Public Publications Listed Yet
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-secondary">
          EcoWeave Technologies only lists verified, approved research papers and documented project outcomes. Check back as cohort research concludes.
        </p>
        <Link
          href="/research"
          className="mt-6 inline-flex rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-surface hover:bg-espresso"
        >
          Back to Research Hub
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {pubs.map((pub) => (
        <article key={pub.id} className="rounded-2xl border border-border bg-surface p-7">
          <div className="flex flex-wrap items-center gap-3 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-secondary">
            <span className="rounded-full border border-border bg-background px-3 py-0.5 text-primary">
              {pub.domain}
            </span>
            {pub.publishedDate && <span>Published {formatDate(pub.publishedDate)}</span>}
            {pub.doi && <span className="font-mono text-espresso">DOI: {pub.doi}</span>}
          </div>
          <h2 className="mt-3 font-serif text-[1.65rem] font-semibold text-espresso">
            {pub.title}
          </h2>
          <p className="mt-1 text-xs font-medium text-secondary">Authors: {pub.authors}</p>
          <p className="mt-4 text-sm leading-relaxed text-espresso/90">{pub.abstract}</p>
          {pub.references && (
            <p className="mt-3 rounded-lg border border-border bg-background p-3 text-xs text-secondary">
              <span className="font-semibold text-espresso">References:</span> {pub.references}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            {pub.fileId && (
              <a
                href={`/api/publications/${pub.id}/file`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso"
              >
                <FileText className="h-3.5 w-3.5" /> Read Document
              </a>
            )}
            {pub.externalUrl && (
              <a
                href={pub.externalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-espresso hover:bg-soft-beige"
              >
                <ExternalLink className="h-3.5 w-3.5" /> External Link
              </a>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

export default function ResearchPublicationsPage() {
  return (
    <PageFrame>
      <PageHero
        breadcrumbLabel="Publications"
        eyebrow="Research Archive"
        title={
          <>
            Approved research{" "}
            <span className="italic font-medium text-primary">publications</span>
          </>
        }
        description="Publicly approved technical notes, literature syntheses, and project outcomes authored across EcoWeave Technologies."
      />
      <section className="bg-background py-16 sm:py-20">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
          <Suspense fallback={<div className="p-8 text-center text-sm text-secondary">Loading publications...</div>}>
            <PublicationsList />
          </Suspense>
        </div>
      </section>
    </PageFrame>
  );
}
