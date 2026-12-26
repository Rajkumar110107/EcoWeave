import { Suspense } from "react";
import type { Metadata } from "next";
import { Download, Files } from "lucide-react";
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
  title: "My Documents — EcoWeave Student Portal",
};

async function DocumentsView() {
  return (
    <StudentPortalLayout contextPath="/student/documents">
      {async (user) => {
        // Strictly display ONLY approved & issued documents
        const docs = await prisma.issuedDocument.findMany({
          where: {
            studentId: user.id,
            isApproved: true,
            issuedAt: { not: null },
          },
          orderBy: { issuedAt: "desc" },
        });

        return (
          <>
            <StudentPageHeader
              eyebrow="Authorized Records"
              title="My Documents"
              description="Access offer letters, onboarding documents, payment receipts, and certificates after formal approval and issuance."
            />

            {docs.length === 0 ? (
              <StudentEmptyState
                icon={<Files className="h-5 w-5" />}
                title="No issued documents yet"
                description="Documents appear here strictly after valid approval and official issuance by EcoWeave Technologies."
              />
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {docs.map((doc) => (
                  <article
                    key={doc.id}
                    className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6"
                  >
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-secondary">
                      {DOCUMENT_TYPE_LABELS[doc.type]}
                    </p>
                    <h2 className="mt-2 font-serif text-[1.45rem] font-semibold text-espresso">
                      {doc.title}
                    </h2>
                    <p className="mt-2 font-mono text-xs text-primary">
                      Ref: {doc.referenceCode}
                    </p>
                    <p className="mt-1 flex-1 text-xs text-secondary">
                      Issued: {formatDate(doc.issuedAt)} &middot; {doc.issuedBy}
                    </p>

                    <div className="mt-5 border-t border-border pt-4">
                      {doc.fileId ? (
                        <a
                          href={`/api/student/files/${doc.fileId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline"
                        >
                          <Download className="h-4 w-4" />
                          <span>Download Document</span>
                        </a>
                      ) : (
                        <span className="text-xs text-secondary">
                          Official record verified
                        </span>
                      )}
                    </div>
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

export default function StudentDocumentsPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <DocumentsView />
    </Suspense>
  );
}
