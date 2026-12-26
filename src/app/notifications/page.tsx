import { Suspense } from "react";
import type { Metadata } from "next";
import { NotificationsClient } from "@/components/comms/notifications-client";
import { RolePortalShell } from "@/components/comms/role-portal-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireUser } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Notifications — EcoWeave Technologies",
};

async function NotificationsContent() {
  const user = await requireUser();
  const [items, unreadCount, pref] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
    prisma.notificationPreference.findUnique({ where: { userId: user.id } }),
  ]);

  return (
    <RolePortalShell
      user={user}
      title="Notification Centre"
      description="Manage updates across internships, courses, research, ambassador programmes, and messages."
    >
      <StudentPageHeader
        eyebrow="Activity & Alerts"
        title="Notification Centre"
        description="Filter by category, manage read status, and configure your notification preferences."
      />
      <NotificationsClient
        initialItems={items.map((n) => ({
          id: n.id,
          category: n.category,
          title: n.title,
          message: n.message,
          linkHref: n.linkHref,
          isRead: n.isRead,
          createdAt: n.createdAt.toISOString(),
        }))}
        initialUnread={unreadCount}
        initialPreferences={
          pref ?? {
            inAppEnabled: true,
            emailEnabled: true,
            internshipEmails: true,
            courseEmails: true,
            researchEmails: true,
            ambassadorEmails: true,
            messageEmails: true,
            announcementEmails: true,
          }
        }
      />
    </RolePortalShell>
  );
}

export default function NotificationsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading notifications...</div>}>
      <NotificationsContent />
    </Suspense>
  );
}
