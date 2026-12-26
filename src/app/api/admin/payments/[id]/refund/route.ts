import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { refundRazorpayPayment } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  const order = await prisma.courseOrder.findUnique({
    where: { id },
    include: {
      course: { select: { title: true } },
      transactions: {
        where: { status: "VERIFIED" },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  if (!order || order.status !== "PAID") {
    return NextResponse.json(
      { error: "Only paid orders can be refunded." },
      { status: 400 }
    );
  }

  const verifiedTx = order.transactions[0];
  if (!verifiedTx?.providerPaymentId) {
    return NextResponse.json(
      { error: "No verified provider payment ID found for refund." },
      { status: 400 }
    );
  }

  const refundResult = await refundRazorpayPayment({
    providerPaymentId: verifiedTx.providerPaymentId,
    amountCents: order.amountCents,
  });

  if (!refundResult.ok) {
    return NextResponse.json(
      { error: refundResult.error ?? "Refund failed." },
      { status: 502 }
    );
  }

  await prisma.$transaction([
    prisma.courseOrder.update({
      where: { id: order.id },
      data: { status: "REFUNDED" },
    }),
    prisma.paymentTransaction.update({
      where: { id: verifiedTx.id },
      data: { status: "REFUNDED" },
    }),
    prisma.payment.updateMany({
      where: { reference: verifiedTx.providerPaymentId },
      data: { status: "REFUNDED" },
    }),
  ]);

  await createStudentNotification({
    userId: order.studentId,
    category: "PAYMENT_CONFIRMATION",
    title: "Refund Processed",
    message: `A refund has been initiated for ${order.course.title} (Order ${order.orderRef}).`,
    linkHref: "/student/payments",
  });

  return NextResponse.json({ message: "Refund processed via payment provider." });
}
