import { Suspense } from "react";
import type { Metadata } from "next";
import { MessageSquare } from "lucide-react";
import { MentorShell } from "@/components/ims/mentor-shell";
import { MentorMessagesClient } from "@/components/mentor/mentor-messages-client";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Messages — EcoWeave Mentor Portal",
};

async function MentorMessagesContent() {
  const mentor = await requireRole(["MENTOR"], "/mentor/messages");

  const assignments = await prisma.mentorAssignment.findMany({
    where: { mentorId: mentor.id },
    include: {
      student: { select: { name: true, email: true } },
      internship: { select: { title: true } },
      messages: {
        include: { sender: { select: { name: true, email: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  return (
    <MentorShell mentorName={mentor.name ?? "Mentor"} mentorEmail={mentor.email}>
      <StudentPageHeader
        eyebrow="Communication"
        title="Messages"
        description="Direct authorized conversations strictly with students assigned to you."
      />
      {assignments.length === 0 ? (
        <StudentEmptyState
          icon={<MessageSquare className="h-5 w-5" />}
          title="No active conversations"
          description="Message threads become available once students are assigned to you."
        />
      ) : (
        <MentorMessagesClient
          threads={assignments.map((a) => ({
            assignmentId: a.id,
            studentName: a.student.name ?? a.student.email,
            internshipTitle: a.internship.title,
            messages: a.messages.map((m) => ({
              id: m.id,
              senderName: m.sender.name ?? m.sender.email,
              isMine: m.senderId === mentor.id,
              body: m.body,
              createdAt: m.createdAt.toISOString(),
            })),
          }))}
        />
      )}
    </MentorShell>
  );
}

export default function MentorMessagesPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading messages...</div>}>
      <MentorMessagesContent />
    </Suspense>
  );
}
