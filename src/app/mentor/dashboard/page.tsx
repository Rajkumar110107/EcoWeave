import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  Bell,
  Briefcase,
  CalendarClock,
  FileCheck2,
  ListChecks,
  Megaphone,
  Users,
} from "lucide-react";
import { MentorShell } from "@/components/ims/mentor-shell";
import { StatCard, StatusBadge } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/student-helpers";

export const metadata: Metadata = {
  title: "Mentor Dashboard — EcoWeave Technologies",
};

async function MentorDashboardContent() {
  const user = await requireRole(["MENTOR"], "/mentor/dashboard");

  const [
    internshipsCount,
    studentsCount,
    pendingSubmissionsCount,
    attentionTasks,
    recentSubmissions,
    notifications,
    announcements,
  ] = await Promise.all([
    prisma.internshipMentor.count({ where: { mentorId: user.id } }),
    prisma.mentorAssignment.count({ where: { mentorId: user.id } }),
    prisma.internshipSubmission.count({
      where: { status: "PENDING_REVIEW", task: { mentorId: user.id } },
    }),
    prisma.internshipTask.findMany({
      where: {
        mentorId: user.id,
        status: { in: ["TODO", "IN_PROGRESS", "SUBMITTED", "REVISION_REQUESTED"] },
      },
      include: { internship: { select: { title: true } } },
      orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
      take: 6,
    }),
    prisma.internshipSubmission.findMany({
      where: { task: { mentorId: user.id } },
      include: {
        student: { select: { name: true, email: true } },
        task: { select: { title: true } },
      },
      orderBy: { submittedAt: "desc" },
      take: 5,
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.mentorAnnouncement.findMany({
      where: { mentorId: user.id },
      include: { internship: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
  ]);

  return (
    <MentorShell mentorName={user.name ?? "Mentor"} mentorEmail={user.email}>
      <div className="space-y-8">
        <section className="rounded-2xl border border-border bg-surface p-7 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-secondary">
                Mentor Workspace
              </p>
              <h1 className="mt-2 font-serif text-[clamp(2rem,3.4vw,2.7rem)] font-semibold text-espresso">
                Welcome, {user.name ?? "Mentor"}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-secondary">
                {user.profile?.qualification
                  ? `${user.profile.qualification}${
                      user.profile.institution ? ` · ${user.profile.institution}` : ""
                    }`
                  : "Manage assigned interns, tasks, submission reviews, attendance, and completion evaluations."}
              </p>
            </div>
            <Link
              href="/mentor/profile"
              className="shrink-0 rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-espresso hover:bg-soft-beige"
            >
              Edit Profile
            </Link>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Assigned Internships" value={internshipsCount} icon={<Briefcase className="h-4 w-4" />} href="/mentor/internships" />
          <StatCard label="Assigned Students" value={studentsCount} icon={<Users className="h-4 w-4" />} href="/mentor/students" />
          <StatCard label="Pending Reviews" value={pendingSubmissionsCount} icon={<FileCheck2 className="h-4 w-4" />} href="/mentor/submissions" />
          <StatCard label="Active Tasks" value={attentionTasks.length} icon={<ListChecks className="h-4 w-4" />} href="/mentor/tasks" />
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          {/* Tasks & Deadlines */}
          <div className="rounded-2xl border border-border bg-surface p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-primary" />
                <h2 className="font-serif text-[1.38rem] font-semibold text-espresso">
                  Tasks &amp; Deadlines
                </h2>
              </div>
              <Link href="/mentor/tasks" className="text-xs font-semibold text-primary hover:underline">
                Manage
              </Link>
            </div>
            {attentionTasks.length === 0 ? (
              <p className="py-5 text-xs text-secondary">No active tasks right now.</p>
            ) : (
              <ul className="divide-y divide-border/70">
                {attentionTasks.map((t) => (
                  <li key={t.id} className="flex items-start justify-between gap-2 py-3 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-espresso">{t.title}</p>
                      <p className="text-secondary">{t.internship.title} &middot; Due {formatDate(t.dueDate)}</p>
                    </div>
                    <StatusBadge status={t.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Recent Student Activity */}
          <div className="rounded-2xl border border-border bg-surface p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-[1.38rem] font-semibold text-espresso">
                Recent Submissions
              </h2>
              <Link href="/mentor/submissions" className="text-xs font-semibold text-primary hover:underline">
                Review
              </Link>
            </div>
            {recentSubmissions.length === 0 ? (
              <p className="py-5 text-xs text-secondary">No student submissions received yet.</p>
            ) : (
              <ul className="divide-y divide-border/70">
                {recentSubmissions.map((s) => (
                  <li key={s.id} className="py-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-espresso">{s.student.name ?? s.student.email}</p>
                      <StatusBadge status={s.status} />
                    </div>
                    <p className="mt-0.5 text-secondary">
                      {s.task.title} &middot; v{s.version} &middot; {formatDate(s.submittedAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Notifications & Announcements */}
          <div className="rounded-2xl border border-border bg-surface p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary" />
                <h2 className="font-serif text-[1.38rem] font-semibold text-espresso">
                  Updates
                </h2>
              </div>
              <Link href="/mentor/announcements" className="text-xs font-semibold text-primary hover:underline">
                Post
              </Link>
            </div>
            {notifications.length === 0 && announcements.length === 0 ? (
              <p className="py-5 text-xs text-secondary">No recent notifications or announcements.</p>
            ) : (
              <ul className="space-y-3 text-xs">
                {notifications.map((n) => (
                  <li key={n.id} className="rounded-lg bg-background p-3">
                    <p className="font-semibold text-espresso">{n.title}</p>
                    <p className="mt-0.5 text-secondary">{n.message}</p>
                  </li>
                ))}
                {announcements.map((a) => (
                  <li key={a.id} className="rounded-lg border border-border bg-navbar p-3">
                    <p className="inline-flex items-center gap-1.5 font-semibold text-primary">
                      <Megaphone className="h-3 w-3" />
                      {a.title}
                    </p>
                    <p className="mt-0.5 text-secondary">{a.internship.title}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </MentorShell>
  );
}

export default function MentorDashboardPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading mentor workspace...</div>}>
      <MentorDashboardContent />
    </Suspense>
  );
}
