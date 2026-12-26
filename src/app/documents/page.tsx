import { Suspense } from "react";
import type { Metadata } from "next";
import { DocumentsClient } from "@/components/comms/documents-client";
import { RolePortalShell } from "@/components/comms/role-portal-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireUser } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { getStorageStatusSummary } from "@/lib/storage";

export const metadata: Metadata = {
  title: "Document Centre — EcoWeave Technologies",
};

async function DocumentsContent() {
  const user = await requireUser();
  const isAdmin = user.role === "ADMIN";
  const storageSummary = getStorageStatusSummary();

  const docs = await prisma.storedFile.findMany({
    where: isAdmin ? {} : { userId: user.id },
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <RolePortalShell
      user={user}
      title="Document Centre"
      description="Manage uploaded documents, check verification status, and download permitted files securely."
    >
      <StudentPageHeader
        eyebrow="Protected File Management"
        title="Document Centre"
        description={
          isAdmin
            ? "Review, verify, or reject uploaded user documents stored securely outside public directories."
            : "View your authorized uploads, replace files, and track verification status."
        }
      />
      <DocumentsClient
        isAdmin={isAdmin}
        storageSummary={storageSummary}
        documents={docs.map((d) => ({
          id: d.id,
          originalName: d.originalName,
          ownerName: d.user.name ?? d.user.email,
          category: d.category,
          mimeType: d.mimeType,
          sizeBytes: d.sizeBytes,
          storageProvider: d.storageProvider,
          verificationStatus: d.verificationStatus,
          reviewNote: d.reviewNote,
          createdAt: d.createdAt.toISOString(),
        }))}
      />
    </RolePortalShell>
  );
}

export default function DocumentsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading documents...</div>}>
      <DocumentsContent />
    </Suspense>
  );
}
