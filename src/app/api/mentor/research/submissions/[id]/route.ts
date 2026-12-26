import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { researchSubmissionReviewSchema } from "@/lib/validation/research-ambassador";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: mentor, response } = await authorizeApi(["MENTOR"]);
  if (response) return response;

  const { id } = await context.params;
  const submission = await prisma.researchSubmission.findUnique({
    where: { id },
    include: { research: { select: { mentorId: true, title: true } } },
  });
  if (!submission) {
    return NextResponse.json({ error: "Submission not found." }, { status: 404 });
  }
  if (submission.research.mentorId !== mentor.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = researchSubmissionReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid review." },
      { status: 400 }
    );
  }

  await prisma.researchSubmission.update({
    where: { id },
    data: {
      status: parsed.data.status,
      mentorFeedback: parsed.data.mentorFeedback,
      reviewedById: mentor.id,
      reviewedAt: new Date(),
    },
  });

  await createStudentNotification({
    userId: submission.studentId,
    category: "MENTOR_FEEDBACK",
    title: `Research Feedback: ${submission.title}`,
    message: parsed.data.mentorFeedback,
    linkHref: "/student/research",
  });

  return NextResponse.json({ message: "Submission review saved." });
}
