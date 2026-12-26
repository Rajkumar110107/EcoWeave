import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Award, ShieldCheck } from "lucide-react";
import { MentorShell } from "@/components/ims/mentor-shell";
import {
  StatusBadge,
  StudentEmptyState,
  StudentPageHeader,
} from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/student-helpers";

export const metadata: Metadata = {
  title: "Completion Recommendations — EcoWeave Mentor Portal",
};

async function MentorCompletionContent() {
  const mentor = await requireRole(["MENTOR"], "/mentor/completion");

  const assignments = await prisma.mentorAssignment.findMany({
    where: { mentorId: mentor.id },
    include: {
      student: { select: { name: true, email: true } },
      internship: {
        include: {
          milestones: {
            where: { mentorId: mentor.id },
            select: { status: true },
          },
          tasks: {
            where: { mentorId: mentor.id },
            select: { status: true },
          },
        },
      },
      evaluation: { select: { recommendedForCompletion: true, submittedAt: true } },
      completion: { select: { status: true, certificateRef: true, approvedAt: true } },
    },
  });

  return (
    <MentorShell mentorName={mentor.name ?? "Mentor"} mentorEmail={mentor.email}>
      <StudentPageHeader
        eyebrow="Certification Workflow"
        title="Completion & Recommendations"
        description="Review milestone completion, verify evaluations, and track completion recommendations sent to administrators. Official certificates are issued strictly by administrators."
      />

      <div className="mb-6 flex items-start gap-3 rounded-xl border border-primary/20 bg-soft-beige px-5 py-3.5 text-xs text-espresso">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <span>
          Mentors submit final evaluations and completion recommendations. Only
          authorized Administrators can approve final completion and issue
          official EcoWeave certificates.
        </span>
      </div>

      {assignments.length === 0 ? (
        <StudentEmptyState
          icon={<Award className="h-5 w-5" />}
          title="No completion records yet"
          description="Assigned students will appear here so you can confirm milestones and recommend completion."
        />
      ) : (
        <div className="space-y-4">
          {assignments.map((a) => {
            const totalMs = a.internship.milestones.length;
            const doneMs = a.internship.milestones.filter(
              (m) => m.status === "COMPLETED"
            ).length;
            const totalTasks = a.internship.tasks.length;
            const doneTasks = a.internship.tasks.filter(
              (t) => t.status === "APPROVED"
            ).length;

            return (
              <article key={a.id} className="rounded-2xl border border-border bg-surface p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <h2 className="font-serif text-[1.5rem] font-semibold text-espresso">
                      {a.student.name ?? a.student.email}
                    </h2>
                    <p className="text-xs text-secondary">{a.internship.title}</p>
                  </div>
                  <StatusBadge status={a.completion?.status ?? "IN_PROGRESS"} />
                </div>

                <div className="mt-4 grid gap-4 text-xs sm:grid-cols-3">
                  <div className="rounded-xl border border-border bg-background p-3.5">
                    <p className="text-secondary">Milestones Confirmed</p>
                    <p className="mt-1 text-base font-semibold text-espresso">
                      {doneMs} / {totalMs}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-background p-3.5">
                    <p className="text-secondary">Approved Tasks</p>
                    <p className="mt-1 text-base font-semibold text-espresso">
                      {doneTasks} / {totalTasks}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-background p-3.5">
                    <p className="text-secondary">Evaluation Status</p>
                    <p className="mt-1 text-sm font-semibold text-primary">
                      {a.evaluation
                        ? `Submitted (${formatDate(a.evaluation.submittedAt)})`
                        : "Pending"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
                  {a.completion?.certificateRef ? (
                    <span className="inline-flex items-center gap-2 rounded-lg border border-primary/25 bg-champagne/70 px-3.5 py-2 text-xs font-semibold text-espresso">
                      <Award className="h-4 w-4 text-primary" />
                      Admin Issued Certificate: {a.completion.certificateRef}
                    </span>
                  ) : (
                    <Link
                      href="/mentor/evaluations"
                      className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso"
                    >
                      {a.evaluation
                        ? "Review / Update Evaluation"
                        : "Submit Evaluation & Recommend"}
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </MentorShell>
  );
}

export default function MentorCompletionPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading completion status...</div>}>
      <MentorCompletionContent />
    </Suspense>
  );
}
