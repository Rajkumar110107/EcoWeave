import { Suspense } from "react";
import type { Metadata } from "next";
import { ProfileEditor } from "@/components/student/profile-editor";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import { StudentPageHeader } from "@/components/student/student-ui";

export const metadata: Metadata = {
  title: "My Profile — EcoWeave Student Portal",
};

async function ProfileView() {
  return (
    <StudentPortalLayout contextPath="/student/profile">
      {(user) => (
        <>
          <StudentPageHeader
            eyebrow="Account & Academics"
            title="My Profile"
            description="Keep your personal, academic, skill, and project details up to date for internship and research applications."
          />
          <ProfileEditor
            initial={{
              name: user.name ?? "",
              email: user.email,
              avatarUrl: user.profile?.avatarUrl ?? "",
              mobileNumber: user.profile?.mobileNumber ?? "",
              college: user.profile?.college ?? "",
              department: user.profile?.department ?? "",
              degree: user.profile?.degree ?? "",
              academicYear: user.profile?.academicYear ?? "",
              skills: user.profile?.skills ?? "",
              areasOfInterest: user.profile?.areasOfInterest ?? "",
              bio: user.profile?.bio ?? "",
              projectsSummary: user.profile?.projectsSummary ?? "",
              experienceSummary: user.profile?.experienceSummary ?? "",
              githubUrl: user.profile?.githubUrl ?? "",
              linkedinUrl: user.profile?.linkedinUrl ?? "",
              website: user.profile?.website ?? "",
            }}
          />
        </>
      )}
    </StudentPortalLayout>
  );
}

export default function StudentProfilePage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <ProfileView />
    </Suspense>
  );
}
