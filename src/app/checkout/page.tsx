import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { CheckoutClient } from "@/components/lms/checkout-client";
import { PageFrame } from "@/components/page-frame";
import { requireRole } from "@/lib/dal";
import { isRazorpayConfigured } from "@/lib/payments";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Checkout — EcoWeave Technologies",
};

async function CheckoutContent({
  searchParams,
}: {
  searchParams: Promise<{ courseId?: string }>;
}) {
  await requireRole(["STUDENT"], "/checkout");
  const { courseId } = await searchParams;

  if (!courseId) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface p-8 text-center">
        <p className="text-sm text-secondary">No course selected for checkout.</p>
        <Link href="/courses" className="mt-4 inline-flex rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-surface">
          Browse Courses
        </Link>
      </div>
    );
  }

  const course = await prisma.course.findFirst({
    where: { id: courseId, isPublished: true, status: "PUBLISHED" },
    select: { id: true, title: true, isFree: true, priceCents: true, currency: true },
  });

  if (!course) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface p-8 text-center">
        <p className="text-sm text-secondary">Course not found or unavailable.</p>
      </div>
    );
  }

  return (
    <CheckoutClient
      courseId={course.id}
      courseTitle={course.title}
      amountCents={course.priceCents}
      currency={course.currency}
      gatewayConfigured={isRazorpayConfigured()}
    />
  );
}

export default function CheckoutPage(props: {
  searchParams: Promise<{ courseId?: string }>;
}) {
  return (
    <PageFrame>
      <section className="bg-background px-5 py-16 sm:py-24">
        <Suspense fallback={<div className="p-10 text-center text-sm text-secondary">Loading checkout...</div>}>
          <CheckoutContent searchParams={props.searchParams} />
        </Suspense>
      </section>
    </PageFrame>
  );
}
