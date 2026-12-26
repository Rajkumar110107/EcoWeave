import { Suspense } from "react";
import type { Metadata } from "next";
import { SettingsClient } from "@/components/student/settings-client";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import { StudentPageHeader } from "@/components/student/student-ui";

export const metadata: Metadata = {
  title: "Settings — EcoWeave Student Portal",
};

async function SettingsView() {
  return (
    <StudentPortalLayout contextPath="/student/settings">
      {(user) => (
        <>
          <StudentPageHeader
            eyebrow="Preferences"
            title="Settings"
            description="Manage communication preferences and review your account security status."
          />
          <SettingsClient
            initialEmailNotifications={user.profile?.emailNotifications ?? true}
            initialDeadlineReminders={user.profile?.deadlineReminders ?? true}
            emailVerified={Boolean(user.emailVerified)}
            email={user.email}
          />
        </>
      )}
    </StudentPortalLayout>
  );
}

export default function StudentSettingsPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <SettingsView />
    </Suspense>
  );
}
