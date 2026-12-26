import { Suspense } from "react";
import type { Metadata } from "next";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import { SupportClient } from "@/components/student/support-client";
import { StudentPageHeader } from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Support — EcoWeave Student Portal",
};

async function SupportView() {
  return (
    <StudentPortalLayout contextPath="/student/support">
      {async (user) => {
        const tickets = await prisma.supportTicket.findMany({
          where: { studentId: user.id },
          orderBy: { createdAt: "desc" },
        });

        return (
          <>
            <StudentPageHeader
              eyebrow="Help Desk"
              title="Support"
              description="Submit questions regarding internships, courses, research, documents, or technical issues."
            />
            <SupportClient
              tickets={tickets.map((t) => ({
                id: t.id,
                subject: t.subject,
                category: t.category,
                message: t.message,
                status: t.status,
                response: t.response,
                createdAt: t.createdAt.toISOString(),
              }))}
            />
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentSupportPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <SupportView />
    </Suspense>
  );
}
