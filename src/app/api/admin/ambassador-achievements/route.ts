import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { generateAmbassadorCertificateRef } from "@/lib/research-helpers";
import { createStudentNotification } from "@/lib/student-activity";
import { ambassadorAchievementCreateSchema } from "@/lib/validation/research-ambassador";

export async function POST(request: Request) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = ambassadorAchievementCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid achievement data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const ambassador = await prisma.user.findUnique({
    where: { id: d.ambassadorId },
    select: { id: true, name: true, email: true },
  });
  if (!ambassador) {
    return NextResponse.json({ error: "Ambassador user not found." }, { status: 404 });
  }

  let certificateRef: string | null = null;
  let issuedDocumentId: string | null = null;

  if (d.issueCertificate) {
    certificateRef = generateAmbassadorCertificateRef();
    const doc = await prisma.issuedDocument.create({
      data: {
        studentId: ambassador.id,
        type: "AMBASSADOR_CERTIFICATE",
        title: d.title,
        referenceCode: certificateRef,
        issuedBy: "EcoWeave Technologies",
        isApproved: true,
        issuedAt: new Date(),
      },
      select: { id: true },
    });
    issuedDocumentId = doc.id;
  }

  const achievement = await prisma.ambassadorAchievement.create({
    data: {
      ambassadorId: ambassador.id,
      title: d.title,
      description: d.description || null,
      recognizedById: admin.id,
      certificateRef,
      issuedDocumentId,
    },
    select: { id: true, certificateRef: true },
  });

  await createStudentNotification({
    userId: ambassador.id,
    category: d.issueCertificate ? "CERTIFICATE_ISSUANCE" : "GENERAL",
    title: d.issueCertificate ? "Ambassador Certificate Issued" : "New Achievement Recorded",
    message: d.issueCertificate
      ? `Certificate ${certificateRef} issued for "${d.title}".`
      : `You were recognized for "${d.title}".`,
    linkHref: "/ambassador/achievements",
  });

  await logAuthEvent({
    event: d.issueCertificate ? "CERTIFICATE_ISSUED" : "AMBASSADOR_ACTION",
    userId: admin.id,
    email: admin.email,
    metadata: { achievementId: achievement.id, certificateRef, ambassadorId: ambassador.id },
  });

  return NextResponse.json(
    { achievement, message: d.issueCertificate ? "Achievement and certificate issued." : "Achievement recorded." },
    { status: 201 }
  );
}
