import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  AlertCircle,
  BookOpen,
  Briefcase,
  Building2,
  ClipboardList,
  FileCheck2,
  GraduationCap,
  Microscope,
  Users,
} from "lucide-react";
import { AdminAnalyticsCharts } from "@/components/admin/admin-analytics-charts";
import { AdminShell } from "@/components/ims/admin-shell";
import { StatCard } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Administrator Dashboard — EcoWeave Technologies",
};

async function AdminDashboardContent() {
  const user = await requireRole(["ADMIN"], "/admin/dashboard");

  const [
    studentsCount,
    activeMentorsCount,
    ambassadorsCount,
    partnersCount,
    adminsCount,
    activeInternshipsCount,
    totalApplicationsCount,
    pendingApplicationsCount,
    activeCoursesCount,
    totalEnrollmentsCount,
    completedEnrollmentsCount,
    pendingReviewsCount,
    pendingApprovalsCount,
    pendingCompletionsCount,
    inProgressCompletionsCount,
    approvedCompletionsCount,
    appStatusGroups,
    studentDates,
    recentLogs,
  ] = await Promise.all([
    prisma.user.count({ where: { role: { key: "STUDENT" } } }),
    prisma.user.count({ where: { role: { key: "MENTOR" }, isActive: true, isSuspended: false } }),
    prisma.user.count({ where: { role: { key: "AMBASSADOR" } } }),
    prisma.user.count({ where: { role: { key: "PARTNER" } } }),
    prisma.user.count({ where: { role: { key: "ADMIN" } } }),
    prisma.internship.count({ where: { status: "PUBLISHED" } }),
    prisma.internshipApplication.count(),
    prisma.internshipApplication.count({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } } }),
    prisma.course.count({ where: { isPublished: true } }),
    prisma.courseEnrollment.count(),
    prisma.courseEnrollment.count({ where: { completedAt: { not: null } } }),
    prisma.internshipSubmission.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.user.count({ where: { approvalStatus: "PENDING", role: { key: { in: ["MENTOR", "PARTNER"] } } } }),
    prisma.internshipCompletion.count({ where: { status: "PENDING_ADMIN_APPROVAL" } }),
    prisma.internshipCompletion.count({ where: { status: "IN_PROGRESS" } }),
    prisma.internshipCompletion.count({ where: { status: "APPROVED" } }),
    prisma.internshipApplication.groupBy({ by: ["status"], _count: { status: true } }),
    prisma.user.findMany({
      where: { role: { key: "STUDENT" } },
      select: { createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.authAuditLog.findMany({
      take: 15,
      orderBy: { createdAt: "desc" },
      select: { id: true, event: true, email: true, ipAddress: true, createdAt: true },
    }),
  ]);

  const monthBuckets = new Map<string, number>();
  for (const row of studentDates) {
    const key = row.createdAt.toISOString().slice(0, 7);
    monthBuckets.set(key, (monthBuckets.get(key) ?? 0) + 1);
  }
  const registrationsByMonth = Array.from(monthBuckets.entries()).map(([month, count]) => ({
    month,
    count,
  }));

  const statusMap = new Map(appStatusGroups.map((g) => [g.status, g._count.status]));
  const applicationsByStatus = [
    { label: "Submitted", count: statusMap.get("SUBMITTED") ?? 0 },
    { label: "Review", count: statusMap.get("UNDER_REVIEW") ?? 0 },
    { label: "Shortlist", count: statusMap.get("SHORTLISTED") ?? 0 },
    { label: "Selected", count: statusMap.get("SELECTED") ?? 0 },
    { label: "Rejected", count: statusMap.get("REJECTED") ?? 0 },
  ];

  const usersByRole = [
    { label: "Students", count: studentsCount },
    { label: "Mentors", count: activeMentorsCount },
    { label: "Ambassadors", count: ambassadorsCount },
    { label: "Partners", count: partnersCount },
    { label: "Admins", count: adminsCount },
  ];

  const courseStats = [
    { label: "Enrolled", count: totalEnrollmentsCount },
    { label: "Completed", count: completedEnrollmentsCount },
  ];

  const completionStats = [
    { label: "In Progress", count: inProgressCompletionsCount },
    { label: "Pending", count: pendingCompletionsCount },
    { label: "Approved", count: approvedCompletionsCount },
  ];

  const alerts: Array<{ label: string; href: string }> = [];
  if (pendingApprovalsCount > 0) {
    alerts.push({
      label: `${pendingApprovalsCount} mentor/partner account(s) awaiting verification approval`,
      href: "/admin/mentors",
    });
  }
  if (pendingApplicationsCount > 0) {
    alerts.push({
      label: `${pendingApplicationsCount} internship application(s) awaiting review`,
      href: "/admin/applications",
    });
  }
  if (pendingCompletionsCount > 0) {
    alerts.push({
      label: `${pendingCompletionsCount} completion recommendation(s) ready for certificate approval`,
      href: "/admin/completions",
    });
  }

  return (
    <AdminShell adminName={user.name ?? "Admin"} adminEmail={user.email}>
      <div className="space-y-8">
        <section className="rounded-2xl border border-border bg-surface p-7 sm:p-8">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-secondary">
            Platform Overview
          </p>
          <h1 className="mt-2 font-serif text-[clamp(2rem,3.4vw,2.75rem)] font-semibold text-espresso">
            Welcome, {user.name ?? "Administrator"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-secondary">
            Real-time operational metrics, analytics, alerts, and audit logs across EcoWeave Technologies.
          </p>
        </section>

        {/* Alerts */}
        {alerts.length > 0 && (
          <section className="space-y-2">
            {alerts.map((alert) => (
              <Link
                key={alert.label}
                href={alert.href}
                className="flex items-center gap-3 rounded-xl border border-primary/25 bg-soft-beige px-5 py-3 text-xs font-semibold text-espresso hover:bg-champagne/70"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-primary" />
                <span>{alert.label}</span>
              </Link>
            ))}
          </section>
        )}

        {/* 10 Live KPI Cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard label="Students" value={studentsCount} icon={<GraduationCap className="h-4 w-4" />} href="/admin/students" />
          <StatCard label="Active Mentors" value={activeMentorsCount} icon={<Microscope className="h-4 w-4" />} href="/admin/mentors" />
          <StatCard label="Ambassadors" value={ambassadorsCount} icon={<Users className="h-4 w-4" />} href="/admin/ambassadors" />
          <StatCard label="Partners" value={partnersCount} icon={<Building2 className="h-4 w-4" />} href="/admin/partners" />
          <StatCard label="Active Internships" value={activeInternshipsCount} icon={<Briefcase className="h-4 w-4" />} href="/admin/internships" />
          <StatCard label="Total Applications" value={totalApplicationsCount} icon={<FileCheck2 className="h-4 w-4" />} href="/admin/applications" />
          <StatCard label="Pending Apps" value={pendingApplicationsCount} icon={<ClipboardList className="h-4 w-4" />} href="/admin/applications" />
          <StatCard label="Active Courses" value={activeCoursesCount} icon={<BookOpen className="h-4 w-4" />} />
          <StatCard label="Course Enrolments" value={totalEnrollmentsCount} icon={<GraduationCap className="h-4 w-4" />} />
          <StatCard label="Pending Reviews" value={pendingReviewsCount} icon={<FileCheck2 className="h-4 w-4" />} href="/admin/completions" />
        </section>

        {/* 5 Live Recharts Analytics Visualizations */}
        <AdminAnalyticsCharts
          registrationsByMonth={registrationsByMonth}
          applicationsByStatus={applicationsByStatus}
          courseStats={courseStats}
          usersByRole={usersByRole}
          completionStats={completionStats}
        />

        {/* Recent Platform Activities / Security Audit */}
        <section className="rounded-2xl border border-border bg-surface p-7">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="font-serif text-[1.55rem] font-semibold text-espresso">
              Recent Platform &amp; Security Events
            </h2>
            <span className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-secondary">
              Latest 15
            </span>
          </div>

          {recentLogs.length === 0 ? (
            <p className="text-sm text-secondary">No events recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                    <th className="py-3 pr-4">Event</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">IP</th>
                    <th className="py-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {recentLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-3 pr-4 font-mono text-xs text-primary">{log.event}</td>
                      <td className="py-3 pr-4 text-xs text-secondary">{log.email ?? "—"}</td>
                      <td className="py-3 pr-4 font-mono text-xs text-secondary">{log.ipAddress ?? "—"}</td>
                      <td className="py-3 text-xs text-secondary">
                        {log.createdAt.toISOString().replace("T", " ").slice(0, 19)} UTC
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AdminShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading platform dashboard...</div>}>
      <AdminDashboardContent />
    </Suspense>
  );
}
