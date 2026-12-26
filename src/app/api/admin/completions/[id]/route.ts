import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { formatInternshipCertificateRef } from "@/lib/ims-helpers";
import { prisma } from "@/lib/prisma";
import {
  createStudentNotification,
  recordStudentActivity,
} from "@/lib/student-activity";
import { completionDecisionSchema } from "@/lib/validation/ims";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = completionDecisionSchema.safeParse({
    ...(body && typeof body === "object" ? body : {}),
    completionId: id,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid decision payload." },
      { status: 400 }
    );
  }

  const completion = await prisma.internshipCompletion.findUnique({
    where: { id },
    include: {
      internship: { select: { title: true, domain: true, durationLabel: true } },
      student: { select: { id: true, name: true } },
      evaluation: { select: { id: true, recommendedForCompletion: true } },
    },
  });

  if (!completion) {
    return NextResponse.json({ error: "Completion record not found." }, { status: 404 });
  }

  if (parsed.data.decision === "APPROVED" && !completion.evaluation) {
    return NextResponse.json(
      { error: "Cannot approve completion before a mentor evaluation is submitted." },
      { status: 400 }
    );
  }

  if (parsed.data.decision === "APPROVED") {
    const certificateRef =
      completion.certificateRef ?? formatInternshipCertificateRef();

    await prisma.$transaction(async (tx) => {
      let certDocId = completion.certificateDocId;

      if (!certDocId) {
        const issuedCert = await tx.issuedDocument.create({
          data: {
            studentId: completion.studentId,
            type: "INTERNSHIP_CERTIFICATE",
            title: `${completion.internship.title} — Completion Certificate`,
            referenceCode: certificateRef,
            issuedBy: "EcoWeave Technologies",
            isApproved: true,
            issuedAt: new Date(),
            metadata: {
              internshipId: completion.internshipId,
              domain: completion.internship.domain,
              durationLabel: completion.internship.durationLabel,
              approvedBy: admin.id,
            },
          },
          select: { id: true },
        });
        certDocId = issuedCert.id;
      }

      await tx.internshipCompletion.update({
        where: { id: completion.id },
        data: {
          status: "APPROVED",
          adminNote: parsed.data.adminNote || null,
          approvedById: admin.id,
          approvedAt: new Date(),
          certificateRef,
          certificateDocId: certDocId,
        },
      });
    });

    await Promise.all([
      createStudentNotification({
        userId: completion.studentId,
        category: "CERTIFICATE_ISSUANCE",
        title: "Internship Completed & Certificate Issued",
        message: `Congratulations! Your completion for ${completion.internship.title} has been approved and certificate ${certificateRef} is now available.`,
        linkHref: "/student/certificates",
      }),
      recordStudentActivity({
        studentId: completion.studentId,
        action: "Certificate Issued",
        detail: `Issued internship completion certificate ${certificateRef}.`,
        linkHref: "/student/certificates",
      }),
    ]);

    return NextResponse.json({
      message: `Completion approved and certificate ${certificateRef} issued.`,
    });
  }

  await prisma.internshipCompletion.update({
    where: { id: completion.id },
    data: {
      status: parsed.data.decision,
      adminNote: parsed.data.adminNote || null,
      approvedById: admin.id,
    },
  });

  return NextResponse.json({
    message: `Completion marked as ${parsed.data.decision.replace("_", " ")}.`,
  });
}
