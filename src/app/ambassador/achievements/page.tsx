import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Award, ExternalLink } from "lucide-react";
import { AmbassadorShell } from "@/components/ambassador/ambassador-shell";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/student-helpers";

export const metadata: Metadata = {
  title: "Achievements — Ambassador Portal",
};

async function AchievementsContent() {
  const user = await requireRole(["AMBASSADOR"], "/ambassador/achievements");
  const achievements = await prisma.ambassadorAchievement.findMany({
    where: { ambassadorId: user.id },
    orderBy: { awardedAt: "desc" },
  });

  return (
    <AmbassadorShell name={user.name ?? "Ambassador"} email={user.email}>
      <StudentPageHeader
        eyebrow="Recognition"
        title="Achievements & Certificates"
        description="View approved recognitions and verifiable Student Ambassador completion certificates issued by EcoWeave Technologies."
      />
      {achievements.length === 0 ? (
        <StudentEmptyState
          icon={<Award className="h-5 w-5" />}
          title="No achievements recorded yet"
          description="Approved achievements and certificates will appear here once issued by administrators."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {achievements.map((a) => (
            <article key={a.id} className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-secondary">
                <Award className="h-4 w-4 text-primary" />
                <span>Awarded {formatDate(a.awardedAt)}</span>
              </div>
              <h2 className="mt-3 font-serif text-[1.45rem] font-semibold text-espresso">
                {a.title}
              </h2>
              {a.description && <p className="mt-2 text-sm text-secondary">{a.description}</p>}
              {a.certificateRef && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background px-3.5 py-2.5 text-xs">
                  <span className="font-mono font-semibold text-primary">{a.certificateRef}</span>
                  <Link
                    href={`/verify-certificate/${encodeURIComponent(a.certificateRef)}`}
                    className="inline-flex items-center gap-1 font-semibold text-espresso hover:text-primary"
                  >
                    <span>Verify Certificate</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </AmbassadorShell>
  );
}

export default function AmbassadorAchievementsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading achievements...</div>}>
      <AchievementsContent />
    </Suspense>
  );
}
