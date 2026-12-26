import { Suspense } from "react";
import type { Metadata } from "next";
import { AmbassadorApplyClient } from "@/components/ambassador/ambassador-apply-client";
import { PageFrame } from "@/components/page-frame";
import { PageHero } from "@/components/page-hero";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Apply — Student Ambassador Programme",
};

async function ApplyContent() {
  const user = await requireRole(["STUDENT", "AMBASSADOR"], "/ambassador/apply");
  const existing = await prisma.ambassadorApplication.findUnique({
    where: { studentId: user.id },
  });

  return (
    <div className="mx-auto max-w-[920px] px-5 py-14 sm:px-8">
      <AmbassadorApplyClient
        existing={
          existing
            ? {
                college: existing.college,
                department: existing.department,
                academicYear: existing.academicYear,
                skills: existing.skills,
                interests: existing.interests,
                leadershipExperience: existing.leadershipExperience,
                motivation: existing.motivation,
                socialLinks: existing.socialLinks,
                fileId: existing.fileId,
                isDraft: existing.isDraft,
                status: existing.status,
                adminNote: existing.adminNote,
                assignedRegion: existing.assignedRegion,
              }
            : null
        }
      />
    </div>
  );
}

export default function AmbassadorApplyPage() {
  return (
    <PageFrame>
      <PageHero
        breadcrumbLabel="Apply"
        eyebrow="Student Ambassador Programme"
        title={
          <>
            Submit your{" "}
            <span className="italic font-medium text-primary">ambassador application</span>
          </>
        }
        description="Save a draft anytime, attach supporting credentials, and track review decisions directly from your account."
      />
      <section className="bg-background">
        <Suspense fallback={<div className="p-10 text-center text-sm text-secondary">Loading application...</div>}>
          <ApplyContent />
        </Suspense>
      </section>
    </PageFrame>
  );
}
