import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, FlaskConical } from "lucide-react";
import { PageFrame } from "@/components/page-frame";
import { ResearchPageContent } from "@/components/pages/research-page-content";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/student-helpers";

export const metadata: Metadata = {
  title: "Research & Innovation — EcoWeave Technologies",
  description:
    "Explore EcoWeave Technologies research domains, active public research projects, mentors, published outcomes, and student opportunities.",
};

async function LivePublicResearchSection() {
  if (!process.env.DATABASE_URL) return null;

  let projects: Array<{
    id: string;
    title: string;
    domain: string;
    summary: string;
    durationLabel: string | null;
    mentor: { name: string | null } | null;
  }> = [];
  let publications: Array<{
    id: string;
    title: string;
    authors: string;
    domain: string;
    publishedDate: Date | null;
  }> = [];

  try {
    [projects, publications] = await Promise.all([
      prisma.researchProject.findMany({
        where: { isPublic: true, status: { in: ["PUBLISHED", "COMPLETED"] } },
        select: {
          id: true,
          title: true,
          domain: true,
          summary: true,
          durationLabel: true,
          mentor: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.researchPublication.findMany({
        where: { isPublic: true },
        select: {
          id: true,
          title: true,
          authors: true,
          domain: true,
          publishedDate: true,
        },
        orderBy: { publishedDate: "desc" },
        take: 3,
      }),
    ]);
  } catch {
    return null;
  }

  if (projects.length === 0 && publications.length === 0) return null;

  return (
    <section className="border-b border-border bg-navbar py-16 sm:py-20">
      <div className="mx-auto max-w-[1360px] space-y-12 px-5 sm:px-8 lg:px-10">
        {projects.length > 0 && (
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-secondary">
                  Active Public Projects
                </p>
                <h2 className="mt-2 font-serif text-[2rem] font-semibold text-espresso">
                  Current Research Initiatives
                </h2>
              </div>
              <Link
                href="/student/research"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-espresso"
              >
                <span>Open Student Research Hub</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <article
                  key={p.id}
                  className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6"
                >
                  <div className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-secondary">
                    <FlaskConical className="h-3.5 w-3.5 text-primary" />
                    <span>{p.domain}</span>
                  </div>
                  <h3 className="mt-3 font-serif text-[1.4rem] font-semibold text-espresso">
                    {p.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-secondary">{p.summary}</p>
                  <p className="mt-4 text-xs text-secondary">
                    Mentor: {p.mentor?.name ?? "To be assigned"}
                    {p.durationLabel ? ` · ${p.durationLabel}` : ""}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}

        {publications.length > 0 && (
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-secondary">
                  Published Outcomes
                </p>
                <h2 className="mt-2 font-serif text-[2rem] font-semibold text-espresso">
                  Recent Research Publications
                </h2>
              </div>
              <Link
                href="/research/publications"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-espresso"
              >
                <span>Browse All Publications</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {publications.map((pub) => (
                <article key={pub.id} className="rounded-2xl border border-border bg-surface p-5">
                  <div className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                    <BookOpen className="h-3.5 w-3.5 text-primary" />
                    <span>{pub.domain}</span>
                  </div>
                  <h3 className="mt-2 font-serif text-[1.25rem] font-semibold text-espresso">
                    {pub.title}
                  </h3>
                  <p className="mt-1 text-xs text-secondary">
                    {pub.authors}
                    {pub.publishedDate ? ` · ${formatDate(pub.publishedDate)}` : ""}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function ResearchPage() {
  return (
    <PageFrame>
      <ResearchPageContent />
      <Suspense fallback={null}>
        <LivePublicResearchSection />
      </Suspense>
    </PageFrame>
  );
}
