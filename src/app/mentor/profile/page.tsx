import { Suspense } from "react";
import type { Metadata } from "next";
import { MentorShell } from "@/components/ims/mentor-shell";
import { MentorProfileEditor } from "@/components/mentor/mentor-profile-editor";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Mentor Profile — EcoWeave Technologies",
};

async function MentorProfileContent() {
  const mentor = await requireRole(["MENTOR"], "/mentor/profile");

  return (
    <MentorShell mentorName={mentor.name ?? "Mentor"} mentorEmail={mentor.email}>
      <StudentPageHeader
        eyebrow="Profile"
        title="Mentor Profile"
        description="Update your biography, qualifications, education, experience, expertise, and portfolio links."
      />
      <MentorProfileEditor
        initial={{
          name: mentor.name ?? "",
          email: mentor.email,
          emailVerified: Boolean(mentor.emailVerified),
          avatarUrl: mentor.profile?.avatarUrl ?? "",
          mobileNumber: mentor.profile?.mobileNumber ?? "",
          bio: mentor.profile?.bio ?? "",
          qualification: mentor.profile?.qualification ?? "",
          education: mentor.profile?.education ?? "",
          institution: mentor.profile?.institution ?? "",
          experienceSummary: mentor.profile?.experienceSummary ?? "",
          areasOfExpertise: mentor.profile?.areasOfExpertise ?? "",
          skills: mentor.profile?.skills ?? "",
          researchExperience: mentor.profile?.researchExperience ?? "",
          linkedinUrl: mentor.profile?.linkedinUrl ?? "",
          website: mentor.profile?.website ?? "",
        }}
      />
    </MentorShell>
  );
}

export default function MentorProfilePage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading profile...</div>}>
      <MentorProfileContent />
    </Suspense>
  );
}
