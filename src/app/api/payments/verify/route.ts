import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { verifyRazorpaySignature } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/security";
import {
  createStudentNotification,
  recordStudentActivity,
} from "@/lib/student-activity";
import { verifyPaymentSchema } from "@/lib/validation/lms";

export async function POST(request: Request) {
  const { user: student, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  const limit = checkRateLimit(`pay-verify:${student.id}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many verification requests. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = verifyPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payment verification payload." }, { status: 400 });
  }

  const d = parsed.data;
  const order = await prisma.courseOrder.findFirst({
    where: {
      id: d.orderId,
      studentId: student.id,
      providerOrderId: d.razorpay_order_id,
    },
    include: { course: { select: { id: true, title: true } } },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (order.status === "PAID") {
    return NextResponse.json({ message: "Payment already verified.", alreadyPaid: true });
  }

  const signatureValid = verifyRazorpaySignature({
    orderId: d.razorpay_order_id,
    paymentId: d.razorpay_payment_id,
    signature: d.razorpay_signature,
  });

  if (!signatureValid) {
    await prisma.$transaction([
      prisma.courseOrder.update({
        where: { id: order.id },
        data: { status: "FAILED" },
      }),
      prisma.paymentTransaction.create({
        data: {
          orderId: order.id,
          providerPaymentId: d.razorpay_payment_id,
          providerSignature: d.razorpay_signature,
          amountCents: order.amountCents,
          currency: order.currency,
          status: "FAILED",
        },
      }),
    ]);

    return NextResponse.json(
      { error: "Payment signature verification failed. Order was not marked paid." },
      { status: 400 }
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.courseOrder.update({
      where: { id: order.id },
      data: { status: "PAID" },
    });

    await tx.paymentTransaction.create({
      data: {
        orderId: order.id,
        providerPaymentId: d.razorpay_payment_id,
        providerSignature: d.razorpay_signature,
        amountCents: order.amountCents,
        currency: order.currency,
        status: "VERIFIED",
        verifiedAt: new Date(),
      },
    });

    await tx.payment.upsert({
      where: { reference: d.razorpay_payment_id },
      update: { status: "VERIFIED", verifiedAt: new Date() },
      create: {
        studentId: student.id,
        reference: d.razorpay_payment_id,
        description: `Course Enrolment: ${order.course.title}`,
        amountCents: order.amountCents,
        currency: order.currency,
        status: "VERIFIED",
        verifiedAt: new Date(),
      },
    });

    await tx.courseEnrollment.upsert({
      where: {
        studentId_courseId: { studentId: student.id, courseId: order.courseId },
      },
      update: {},
      create: { studentId: student.id, courseId: order.courseId },
    });
  });

  await Promise.all([
    createStudentNotification({
      userId: student.id,
      category: "PAYMENT_CONFIRMATION",
      title: "Payment Verified & Enrolment Active",
      message: `Payment ${d.razorpay_payment_id} verified. You are now enrolled in ${order.course.title}.`,
      linkHref: `/student/learning/${order.courseId}`,
    }),
    recordStudentActivity({
      studentId: student.id,
      action: "Paid Course Enrolled",
      detail: `Verified payment for ${order.course.title}.`,
      linkHref: `/student/learning/${order.courseId}`,
    }),
  ]);

  return NextResponse.json({
    message: "Payment verified and enrolment activated.",
    courseId: order.courseId,
  });
}
