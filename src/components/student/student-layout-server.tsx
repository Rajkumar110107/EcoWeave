import "server-only";
import type { ReactNode } from "react";
import { StudentShell } from "@/components/student/student-shell";
import { requireRole, type SafeUserRecord } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export async function StudentPortalLayout({
  contextPath,
  children,
}: {
  contextPath: string;
  children: (user: SafeUserRecord) => Promise<ReactNode> | ReactNode;
}) {
  const user = await requireRole(["STUDENT"], contextPath);
  const unreadNotifications = await prisma.notification.count({
    where: { userId: user.id, isRead: false },
  });

  const content = await children(user);

  return (
    <StudentShell
      studentName={user.name ?? "Student"}
      studentEmail={user.email}
      avatarUrl={user.profile?.avatarUrl ?? null}
      unreadNotifications={unreadNotifications}
    >
      {content}
    </StudentShell>
  );
}

export function StudentLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-8">
      <div className="rounded-xl border border-border bg-surface px-6 py-4 text-sm text-secondary">
        Loading your EcoWeave student workspace...
      </div>
    </div>
  );
}
