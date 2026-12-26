import { Suspense } from "react";
import type { Metadata } from "next";
import { Bell } from "lucide-react";
import { NotificationsClient } from "@/components/student/notifications-client";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import {
  StudentEmptyState,
  StudentPageHeader,
} from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Notifications — EcoWeave Student Portal",
};

async function NotificationsView() {
  return (
    <StudentPortalLayout contextPath="/student/notifications">
      {async (user) => {
        const notifications = await prisma.notification.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: "desc" },
          take: 50,
        });

        return (
          <>
            <StudentPageHeader
              eyebrow="Updates"
              title="Notifications"
              description="Application decisions, project assignments, mentor feedback, course updates, assessment results, payment confirmations, and certificate issuance alerts."
            />

            {notifications.length === 0 ? (
              <StudentEmptyState
                icon={<Bell className="h-5 w-5" />}
                title="You are all caught up"
                description="Notifications about your EcoWeave journey will appear here as activity happens."
              />
            ) : (
              <NotificationsClient
                notifications={notifications.map((n) => ({
                  id: n.id,
                  category: n.category,
                  title: n.title,
                  message: n.message,
                  linkHref: n.linkHref,
                  isRead: n.isRead,
                  createdAt: n.createdAt.toISOString(),
                }))}
              />
            )}
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentNotificationsPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <NotificationsView />
    </Suspense>
  );
}
