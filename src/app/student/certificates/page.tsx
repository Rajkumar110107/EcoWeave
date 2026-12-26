import { Suspense } from "react";
import type { Metadata } from "next";
import { Award, Download } from "lucide-react";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import {
  StudentEmptyState,
  StudentPageHeader,
} from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";
import { DOCUMENT_TYPE_LABELS, formatDate } from "@/lib/student-helpers";

export const metadata: Metadata = {
  title: "My Certificates — EcoWeave Student Portal",
};

async function CertificatesView() {
  return (
    <StudentPortalLayout contextPath="/student/certificates">
      {async (user) => {
        // Strictly display ONLY approved & issued certificates
        const certs = await prisma.issuedDocument.findMany({
          where: {
            studentId: user.id,
            type: { in: ["COURSE_CERTIFICATE", "INTERNSHIP_CERTIFICATE"] },
            isApproved: true,
            issuedAt: { not: null },
          },
          orderBy: { issuedAt: "desc" },
        });

        return (
          <>
            <StudentPageHeader
              eyebrow="Verified Credentials"
              title="My Certificates"
              description="Course and internship completion certificates appear here strictly after approval and issuance."
            />

            {certs.length === 0 ? (
              <StudentEmptyState
                icon={<Award className="h-5 w-5" />}
                title="No certificates issued yet"
                description="Complete your enrolled courses or internship milestones. Approved certificates will become downloadable here."
              />
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {certs.map((cert) => (
                  <article
                    key={cert.id}
                    className="rounded-2xl border border-primary/25 bg-surface p-7"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-champagne/70 text-primary">
                        <Award className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-secondary">
                          {DOCUMENT_TYPE_LABELS[cert.type]}
                        </p>
                        <h2 className="font-serif text-[1.45rem] font-semibold text-espresso">
                          {cert.title}
                        </h2>
                      </div>
                    </div>
                    <p className="mt-4 font-mono text-xs text-primary">
                      Credential ID: {cert.referenceCode}
                    </p>
                    <p className="mt-1 text-xs text-secondary">
                      Issued on {formatDate(cert.issuedAt)} by {cert.issuedBy}
                    </p>
                    {cert.fileId && (
                      <a
                        href={`/api/student/files/${cert.fileId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download Certificate</span>
                      </a>
                    )}
                  </article>
                ))}
              </div>
            )}
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentCertificatesPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <CertificatesView />
    </Suspense>
  );
}
