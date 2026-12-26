import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Bell,
  BookOpen,
  Briefcase,
  CalendarClock,
  ClipboardList,
  FileCheck2,
  FlaskConical,
  UserCheck,
} from "lucide-react";
import { StudentActivityChart } from "@/components/student/student-dashboard-charts";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import { StatCard } from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";
import {
  calculateProfileCompletion,
  formatDate,
  sanitizeInternalHref,
} from "@/lib/student-helpers";

export const metadata: Metadata = {
  title: "Student Dashboard — EcoWeave Technologies",
};

async function DashboardView() {
  return (
    <StudentPortalLayout contextPath="/student/dashboard">
      {async (user) => {
        const [
          applicationsCount,
          activeInternshipsCount,
          enrollments,
          activeResearchCount,
          projects,
          notifications,
          activities,
        ] = await Promise.all([
          prisma.internshipApplication.count({ where: { studentId: user.id } }),
          prisma.internshipApplication.count({
            where: { studentId: user.id, status: "SELECTED" },
          }),
          prisma.courseEnrollment.findMany({
            where: { studentId: user.id },
            include: {
              course: {
                include: {
                  lessons: { select: { id: true } },
                  assignments: { select: { id: true, title: true, dueDate: true } },
                },
              },
            },
            orderBy: { enrolledAt: "desc" },
          }),
          prisma.researchJoinRequest.count({
            where: { studentId: user.id, status: "APPROVED" },
          }),
          prisma.studentProject.findMany({
            where: { studentId: user.id },
            include: {
              milestones: {
                where: { status: { not: "COMPLETED" } },
                orderBy: { dueDate: "asc" },
                take: 3,
              },
            },
          }),
          prisma.notification.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: "desc" },
            take: 5,
          }),
          prisma.studentActivity.findMany({
            where: { studentId: user.id },
            orderBy: { createdAt: "desc" },
            take: 6,
          }),
        ]);

        const completedLessons = await prisma.lessonProgress.findMany({
          where: { studentId: user.id, isCompleted: true },
          select: { lessonId: true },
        });
        const completedLessonIds = new Set(completedLessons.map((l) => l.lessonId));

        const submittedAssignments = await prisma.assignmentSubmission.findMany({
          where: { studentId: user.id },
          select: { assignmentId: true },
        });
        const submittedAssignmentIds = new Set(
          submittedAssignments.map((s) => s.assignmentId)
        );

        const allCourseAssignments = enrollments.flatMap((e) =>
          e.course.assignments.map((a) => ({
            ...a,
            courseTitle: e.course.title,
          }))
        );
        const pendingAssignmentsList = allCourseAssignments.filter(
          (a) => !submittedAssignmentIds.has(a.id)
        );

        const courseProgress = enrollments.map((enrollment) => {
          const total = enrollment.course.lessons.length;
          const done = enrollment.course.lessons.filter((l) =>
            completedLessonIds.has(l.id)
          ).length;
          return {
            name: enrollment.course.title,
            percent: total > 0 ? Math.round((done / total) * 100) : 0,
          };
        });

        const deadlines = [
          ...projects
            .filter((p) => p.dueDate && p.status !== "COMPLETED")
            .map((p) => ({
              id: `proj-${p.id}`,
              title: p.title,
              category: "Project",
              dueDate: p.dueDate!,
              href: "/student/projects",
            })),
          ...pendingAssignmentsList
            .filter((a) => a.dueDate)
            .map((a) => ({
              id: `asg-${a.id}`,
              title: a.title,
              category: a.courseTitle,
              dueDate: a.dueDate!,
              href: "/student/learning",
            })),
        ]
          .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
          .slice(0, 5);

        const completion = calculateProfileCompletion({
          name: user.name,
          emailVerified: user.emailVerified,
          mobileNumber: user.profile?.mobileNumber,
          college: user.profile?.college,
          department: user.profile?.department,
          degree: user.profile?.degree,
          academicYear: user.profile?.academicYear,
          skills: user.profile?.skills,
          areasOfInterest: user.profile?.areasOfInterest,
          bio: user.profile?.bio,
          avatarUrl: user.profile?.avatarUrl,
          projectsSummary: user.profile?.projectsSummary,
        });

        const overviewData = [
          { label: "Applications", count: applicationsCount },
          { label: "Internships", count: activeInternshipsCount },
          { label: "Courses", count: enrollments.length },
          { label: "Research", count: activeResearchCount },
          { label: "Projects", count: projects.length },
        ];

        return (
          <div className="space-y-8">
            {/* Welcome Banner */}
            <section className="relative overflow-hidden rounded-2xl border border-border bg-surface p-7 sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 right-0 h-56 w-56 rounded-full bg-champagne/45 blur-[65px]"
              />
              <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-secondary">
                    Student Workspace
                  </p>
                  <h1 className="mt-2 font-serif text-[clamp(2rem,3.4vw,2.85rem)] font-semibold leading-tight text-espresso">
                    Welcome back, {user.name ?? "Student"}
                  </h1>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-secondary">
                    Track your applications, learning progress, research
                    projects, deadlines, and verified credentials from one calm
                    workspace.
                  </p>
                </div>

                {/* Profile completion meter */}
                <Link
                  href="/student/profile"
                  className="block w-full shrink-0 rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary/50 lg:w-[270px]"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-espresso">
                      <UserCheck className="h-3.5 w-3.5 text-primary" />
                      Profile Completion
                    </span>
                    <span className="font-semibold text-primary">{completion}%</span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-soft-beige">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${completion}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[0.72rem] text-secondary">
                    {completion < 100
                      ? "Complete your profile details →"
                      : "Your profile is complete."}
                  </p>
                </Link>
              </div>
            </section>

            {/* Primary KPI Cards (Strictly Real DB Data) */}
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              <StatCard
                label="Applications"
                value={applicationsCount}
                hint="Total internship applications"
                icon={<FileCheck2 className="h-4 w-4" />}
                href="/student/applications"
              />
              <StatCard
                label="Active Internships"
                value={activeInternshipsCount}
                hint="Selected cohorts"
                icon={<Briefcase className="h-4 w-4" />}
                href="/student/my-internship"
              />
              <StatCard
                label="Enrolled Courses"
                value={enrollments.length}
                hint="In My Learning"
                icon={<BookOpen className="h-4 w-4" />}
                href="/student/learning"
              />
              <StatCard
                label="Research Projects"
                value={activeResearchCount}
                hint="Approved collaborations"
                icon={<FlaskConical className="h-4 w-4" />}
                href="/student/research"
              />
              <StatCard
                label="Pending Assignments"
                value={pendingAssignmentsList.length}
                hint="Awaiting submission"
                icon={<ClipboardList className="h-4 w-4" />}
                href="/student/learning"
              />
            </section>

            {/* Charts */}
            <StudentActivityChart
              overviewData={overviewData}
              courseProgress={courseProgress}
            />

            {/* Lower Grid: Notifications, Deadlines, Activities */}
            <section className="grid gap-6 lg:grid-cols-3">
              {/* Recent Notifications */}
              <div className="flex flex-col rounded-2xl border border-border bg-surface p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-primary" />
                    <h2 className="font-serif text-[1.4rem] font-semibold text-espresso">
                      Notifications
                    </h2>
                  </div>
                  <Link
                    href="/student/notifications"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    View all
                  </Link>
                </div>
                {notifications.length === 0 ? (
                  <p className="py-6 text-xs text-secondary">
                    No notifications yet. Updates on applications, courses, and
                    certificates will appear here.
                  </p>
                ) : (
                  <ul className="divide-y divide-border/70">
                    {notifications.map((note) => (
                      <li key={note.id} className="py-3">
                        <Link
                          href={sanitizeInternalHref(note.linkHref)}
                          className="block group"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-espresso group-hover:text-primary">
                              {note.title}
                            </p>
                            {!note.isRead && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                            )}
                          </div>
                          <p className="mt-1 line-clamp-2 text-[0.74rem] text-secondary">
                            {note.message}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Upcoming Deadlines */}
              <div className="flex flex-col rounded-2xl border border-border bg-surface p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 text-primary" />
                    <h2 className="font-serif text-[1.4rem] font-semibold text-espresso">
                      Upcoming Deadlines
                    </h2>
                  </div>
                </div>
                {deadlines.length === 0 ? (
                  <p className="py-6 text-xs text-secondary">
                    No upcoming project or assignment deadlines scheduled.
                  </p>
                ) : (
                  <ul className="divide-y divide-border/70">
                    {deadlines.map((d) => (
                      <li key={d.id} className="py-3">
                        <Link
                          href={d.href}
                          className="flex items-center justify-between gap-3 group"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-espresso group-hover:text-primary">
                              {d.title}
                            </p>
                            <p className="text-[0.72rem] text-secondary">{d.category}</p>
                          </div>
                          <span className="shrink-0 rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[0.66rem] font-semibold text-secondary">
                            {formatDate(d.dueDate)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Recent Activities */}
              <div className="flex flex-col rounded-2xl border border-border bg-surface p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-serif text-[1.4rem] font-semibold text-espresso">
                    Recent Activity
                  </h2>
                  <Link
                    href="/student/internships"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <span>Explore</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
                {activities.length === 0 ? (
                  <p className="py-6 text-xs text-secondary">
                    Your recent actions across profiles, applications, and
                    courses will appear here.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {activities.map((act) => (
                      <li key={act.id} className="flex gap-3">
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary/70" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-espresso">
                            {act.action}
                          </p>
                          <p className="text-[0.74rem] text-secondary">
                            {act.detail}
                          </p>
                          <p className="mt-0.5 text-[0.66rem] text-secondary/75">
                            {formatDate(act.createdAt)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentDashboardPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <DashboardView />
    </Suspense>
  );
}
