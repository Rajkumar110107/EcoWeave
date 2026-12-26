import { Suspense, type ReactNode } from "react";
import { AmbassadorShell } from "@/components/ambassador/ambassador-shell";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { AdminShell } from "@/components/ims/admin-shell";
import { MentorShell } from "@/components/ims/mentor-shell";
import { StudentShell } from "@/components/student/student-shell";
import type { SafeUserRecord } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export async function RolePortalShell({
  user,
  title,
  description,
  children,
}: {
  user: SafeUserRecord;
  title: string;
  description: string;
  children: ReactNode;
}) {
  if (user.role === "ADMIN") {
    return (
      <AdminShell adminName={user.name ?? "Admin"} adminEmail={user.email}>
        {children}
      </AdminShell>
    );
  }
  if (user.role === "MENTOR") {
    return (
      <MentorShell mentorName={user.name ?? "Mentor"} mentorEmail={user.email}>
        {children}
      </MentorShell>
    );
  }
  if (user.role === "AMBASSADOR") {
    return (
      <AmbassadorShell name={user.name ?? "Ambassador"} email={user.email}>
        {children}
      </AmbassadorShell>
    );
  }
  if (user.role === "STUDENT") {
    const unread = await prisma.notification.count({
      where: { userId: user.id, isRead: false },
    });
    return (
      <StudentShell
        studentName={user.name ?? "Student"}
        studentEmail={user.email}
        avatarUrl={user.profile?.avatarUrl ?? null}
        unreadNotifications={unread}
      >
        {children}
      </StudentShell>
    );
  }

  return (
    <Suspense fallback={<div className="p-8 text-sm text-secondary">Loading...</div>}>
      <DashboardShell user={user} title={title} description={description}>
        {children}
      </DashboardShell>
    </Suspense>
  );
}
