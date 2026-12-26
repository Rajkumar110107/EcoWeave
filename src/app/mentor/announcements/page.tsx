import { Suspense } from "react";
import type { Metadata } from "next";
import { Megaphone } from "lucide-react";
import { MentorShell } from "@/components/ims/mentor-shell";
import { MentorAnnouncementsClient } from "@/components/mentor/mentor-announcements-client";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Announcements — EcoWeave Mentor Portal",
};

async function MentorAnnouncementsContent() {
  const mentor = await requireRole(["MENTOR"], "/mentor/announcements");

  const [links, announcements] = await Promise.all([
    prisma.internshipMentor.findMany({
      where: { mentorId: mentor.id },
      include: { internship: { select: { id: true, title: true } } },
    }),
    prisma.mentorAnnouncement.findMany({
      where: { mentorId: mentor.id },
      include: { internship: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <MentorShell mentorName={mentor.name ?? "Mentor"} mentorEmail={mentor.email}>
      <StudentPageHeader
        eyebrow="Broadcast Updates"
        title="Announcements"
        description="Send internship-related announcements directly to your assigned students with automatic notifications."
      />
      {links.length === 0 ? (
        <StudentEmptyState
          icon={<Megaphone className="h-5 w-5" />}
          title="No assigned internships"
          description="Announcements become available once you are assigned to an internship."
        />
      ) : (
        <MentorAnnouncementsClient
          internships={links.map((l) => l.internship)}
          announcements={announcements.map((a) => ({
            id: a.id,
            internshipTitle: a.internship.title,
            title: a.title,
            body: a.body,
            createdAt: a.createdAt.toISOString(),
          }))}
        />
      )}
    </MentorShell>
  );
}

export default function MentorAnnouncementsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading announcements...</div>}>
      <MentorAnnouncementsContent />
    </Suspense>
  );
}
