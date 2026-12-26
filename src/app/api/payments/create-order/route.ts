import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { generateOrderRef } from "@/lib/lms-helpers";
import {
  createRazorpayOrder,
  getRazorpayPublicKeyId,
  isRazorpayConfigured,
} from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/security";
import { createOrderSchema } from "@/lib/validation/lms";

export async function POST(request: Request) {
  const { user: student, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  const limit = checkRateLimit(`pay-order:${student.id}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many checkout attempts. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Course ID is required." }, { status: 400 });
  }

  const course = await prisma.course.findFirst({
    where: { id: parsed.data.courseId, isPublished: true, status: "PUBLISHED" },
    include: { _count: { select: { enrollments: true } } },
  });

  if (!course) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  if (course.isFree || course.priceCents <= 0) {
    return NextResponse.json(
      { error: "This course is free. Enroll directly from the course page." },
      { status: 400 }
    );
  }

  if (course.enrollmentLimit && course._count.enrollments >= course.enrollmentLimit) {
    return NextResponse.json(
      { error: "This course has reached its enrolment limit." },
      { status: 409 }
    );
  }

  const alreadyEnrolled = await prisma.courseEnrollment.findUnique({
    where: { studentId_courseId: { studentId: student.id, courseId: course.id } },
  });
  if (alreadyEnrolled) {
    return NextResponse.json(
      { error: "You are already enrolled in this course." },
      { status: 409 }
    );
  }

  const orderRef = generateOrderRef();

  if (!isRazorpayConfigured()) {
    const order = await prisma.courseOrder.create({
      data: {
        orderRef,
        studentId: student.id,
        courseId: course.id,
        amountCents: course.priceCents,
        currency: course.currency,
        provider: "razorpay",
        status: "CONFIG_REQUIRED",
      },
      select: { id: true, orderRef: true, status: true },
    });

    return NextResponse.json(
      {
        configured: false,
        order,
        error:
          "Payment gateway credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured. No payment was processed.",
      },
      { status: 503 }
    );
  }

  const providerResult = await createRazorpayOrder({
    amountCents: course.priceCents,
    currency: course.currency,
    receipt: orderRef,
    notes: {
      courseId: course.id,
      studentId: student.id,
      orderRef,
    },
  });

  if (!providerResult.configured) {
    return NextResponse.json(
      { configured: false, error: "Payment gateway is not configured." },
      { status: 503 }
    );
  }

  if (!providerResult.ok) {
    return NextResponse.json(
      { configured: true, error: providerResult.error },
      { status: 502 }
    );
  }

  const order = await prisma.courseOrder.create({
    data: {
      orderRef,
      studentId: student.id,
      courseId: course.id,
      amountCents: course.priceCents,
      currency: course.currency,
      provider: "razorpay",
      providerOrderId: providerResult.orderId,
      status: "PENDING",
    },
    select: { id: true, orderRef: true, providerOrderId: true, amountCents: true, currency: true },
  });

  return NextResponse.json({
    configured: true,
    keyId: getRazorpayPublicKeyId(),
    order,
    courseTitle: course.title,
  });
}
