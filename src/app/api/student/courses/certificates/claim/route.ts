import { NextResponse } from "next/server";
import { z } from "zod";
import { logAuthEvent } from "@/lib/audit";
import { authorizeApi } from "@/lib/dal";
import { generateCourseCertificateNumber } from "@/lib/lms-helpers";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/security";
import { createStudentNotification } from "@/lib/student-activity";

const schema = z.object({ courseId: z.string().trim().min(1) });

export async function POST(request: Request) {
  const { user: student, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  const limit = checkRateLimit(`cert-claim:${student.id}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded. Please try again shortly." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Course ID required." }, { status: 400 });

  const enrollment = await prisma.courseEnrollment.findUnique({
    where: {
      studentId_courseId: { studentId: student.id, courseId: parsed.data.courseId },
    },
    include: {
      course: {
        include: {
          lessons: { where: { isDraft: false }, select: { id: true } },
          assessments: { select: { id: true, title: true } },
        },
      },
    },
  });

  if (!enrollment) {
    return NextResponse.json({ error: "Not enrolled in this course." }, { status: 403 });
  }

  const existing = await prisma.courseCertificate.findUnique({
    where: {
      studentId_courseId: { studentId: student.id, courseId: enrollment.courseId },
    },
  });
  if (existing) {
    return NextResponse.json({ certificate: existing, message: "Certificate already issued." });
  }

  const totalLessons = enrollment.course.lessons.length;
  const completedCount = await prisma.lessonProgress.count({
    where: {
      studentId: student.id,
      isCompleted: true,
      lessonId: { in: enrollment.course.lessons.map((l) => l.id) },
    },
  });

  if (totalLessons === 0 || completedCount < totalLessons) {
    return NextResponse.json(
      { error: "Complete all published lessons before requesting a certificate." },
      { status: 400 }
    );
  }

  // Verify every required assessment has at least one passed attempt
  for (const assessment of enrollment.course.assessments) {
    const passedAttempt = await prisma.assessmentAttempt.findFirst({
      where: {
        assessmentId: assessment.id,
        studentId: student.id,
        passed: true,
        needsManualGrading: false,
      },
      select: { id: true },
    });
    if (!passedAttempt) {
      return NextResponse.json(
        { error: `Pass required assessment "${assessment.title}" first.` },
        { status: 400 }
      );
    }
  }

  const certificateNumber = generateCourseCertificateNumber();
  const issued = await prisma.$transaction(async (tx) => {
    const doc = await tx.issuedDocument.create({
      data: {
        studentId: student.id,
        type: "COURSE_CERTIFICATE",
        title: `${enrollment.course.title} — Course Certificate`,
        referenceCode: certificateNumber,
        issuedBy: "EcoWeave Technologies",
        isApproved: true,
        issuedAt: new Date(),
        metadata: { courseId: enrollment.courseId },
      },
      select: { id: true },
    });

    const cert = await tx.courseCertificate.create({
      data: {
        certificateNumber,
        studentId: student.id,
        courseId: enrollment.courseId,
        issuedDocumentId: doc.id,
        issuedBy: "EcoWeave Technologies",
      },
    });

    if (!enrollment.completedAt) {
      await tx.courseEnrollment.update({
        where: { id: enrollment.id },
        data: { completedAt: new Date() },
      });
    }

    return cert;
  });

  await Promise.all([
    createStudentNotification({
      userId: student.id,
      category: "CERTIFICATE_ISSUANCE",
      title: "Course Certificate Issued",
      message: `Your certificate ${certificateNumber} for ${enrollment.course.title} is now available.`,
      linkHref: "/student/my-certificates",
    }),
    logAuthEvent({
      event: "CERTIFICATE_ISSUED",
      userId: student.id,
      email: student.email,
      metadata: { courseId: enrollment.courseId, certificateNumber },
    }),
  ]);

  return NextResponse.json({ certificate: issued, message: "Certificate issued!" }, { status: 201 });
}
