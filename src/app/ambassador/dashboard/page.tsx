import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Award, Bell, ClipboardList, FileText, MapPin } from "lucide-react";
import { AmbassadorShell } from "@/components/ambassador/ambassador-shell";
import { StatusBadge, StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/student-helpers";

export const metadata: Metadata = {
  title: "Ambassador Dashboard — EcoWeave Technologies",
};

async function AmbassadorDashboardContent() {
  const user = await requireRole(["AMBASSADOR"], "/ambassador/dashboard");

  const [profile, tasks, reports, achievements, campaigns, notifications] =
    await Promise.all([
      prisma.ambassadorApplication.findUnique({ where: { studentId: user.id } }),
      prisma.ambassadorTask.findMany({
        where: { OR: [{ ambassadorId: user.id }, { ambassadorId: null }] },
        orderBy: { dueDate: "asc" },
        take: 5,
      }),
      prisma.ambassadorReport.findMany({
        where: { ambassadorId: user.id },
        include: { campaign: { select: { title: true } } },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
      prisma.ambassadorAchievement.findMany({
        where: { ambassadorId: user.id },
        orderBy: { awardedAt: "desc" },
      }),
      prisma.ambassadorCampaign.findMany({
        where: { status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
      prisma.notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
    ]);

  const pendingTasks = tasks.filter((t) =>
    ["TODO", "REVISION_REQUESTED"].includes(t.status)
  ).length;

  return (
    <AmbassadorShell name={user.name ?? "Ambassador"} email={user.email}>
      <StudentPageHeader
        eyebrow="Campus Leadership"
        title={`Welcome, ${user.name ?? "Ambassador"}`}
        description="Track assigned campaigns, pending activities, submitted reports, achievements, and programme announcements."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Active Campaigns", value: campaigns.length, icon: MapPin },
          { label: "Pending Tasks", value: pendingTasks, icon: ClipboardList },
          { label: "Reports Submitted", value: reports.length, icon: FileText },
          { label: "Achievements", value: achievements.length, icon: Award },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex items-center justify-between text-secondary">
                <span className="text-xs font-medium">{card.label}</span>
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-3 font-serif text-3xl font-semibold text-espresso">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-2xl border border-border bg-surface p-6">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-secondary">
              Ambassador Assignment
            </p>
            <h2 className="mt-1 font-serif text-[1.4rem] font-semibold text-espresso">
              {profile?.college ?? "Institution not yet recorded"}
            </h2>
            <p className="mt-1 text-xs text-secondary">
              Region: {profile?.assignedRegion ?? "Pending assignment"} · Department:{" "}
              {profile?.department ?? "—"}
            </p>
            {profile?.responsibilities && (
              <p className="mt-3 text-sm text-espresso">{profile.responsibilities}</p>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-surface p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-[1.35rem] font-semibold text-espresso">
                Recent Activities &amp; Tasks
              </h2>
              <Link href="/ambassador/activities" className="text-xs font-semibold text-primary hover:underline">
                View All
              </Link>
            </div>
            {tasks.length === 0 ? (
              <p className="mt-3 text-xs text-secondary">No tasks assigned yet.</p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {tasks.map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3.5 py-2.5 text-xs">
                    <div>
                      <p className="font-semibold text-espresso">{t.title}</p>
                      <p className="text-secondary">{t.dueDate ? `Due ${formatDate(t.dueDate)}` : "No deadline"}</p>
                    </div>
                    <StatusBadge status={t.status} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-2xl border border-border bg-surface p-6">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" />
              <h2 className="font-serif text-[1.35rem] font-semibold text-espresso">Notifications</h2>
            </div>
            {notifications.length === 0 ? (
              <p className="mt-3 text-xs text-secondary">You have no recent notifications.</p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {notifications.map((n) => (
                  <li key={n.id} className="rounded-lg border border-border bg-background p-3 text-xs">
                    <p className="font-semibold text-espresso">{n.title}</p>
                    <p className="mt-1 text-secondary">{n.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="font-serif text-[1.35rem] font-semibold text-espresso">
              Active Campaigns
            </h2>
            {campaigns.length === 0 ? (
              <p className="mt-3 text-xs text-secondary">No active campaigns right now.</p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {campaigns.map((c) => (
                  <li key={c.id} className="rounded-lg border border-border bg-background p-3 text-xs">
                    <p className="font-semibold text-espresso">{c.title}</p>
                    <p className="mt-0.5 text-secondary">
                      {c.region ?? "All Regions"} {c.dueDate ? `· Due ${formatDate(c.dueDate)}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </AmbassadorShell>
  );
}

export default function AmbassadorDashboardPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading ambassador workspace...</div>}>
      <AmbassadorDashboardContent />
    </Suspense>
  );
}
