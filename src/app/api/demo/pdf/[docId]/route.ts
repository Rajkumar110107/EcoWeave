import { NextResponse } from "next/server";
import { buildDemoWatermarkedPdf } from "@/lib/demo-pdf";
import { getActiveDemoContext } from "@/lib/demo-session";
import { getDemoDb } from "@/lib/demo-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ docId: string }> }
) {
  const ctx = await getActiveDemoContext();
  if (!ctx) {
    return NextResponse.json({ error: "Demo session required." }, { status: 401 });
  }

  const { docId } = await context.params;
  const db = await getDemoDb(ctx.sessionId);
  const doc = db.documents.find((d) => d.id === docId);
  if (!doc) {
    return NextResponse.json({ error: "Demo document not found." }, { status: 404 });
  }

  const owner = db.users.find((u) => u.id === doc.ownerId);
  const docTypeLabel =
    doc.type === "OFFER_LETTER"
      ? "OFFER LETTER"
      : doc.type === "RECEIPT"
        ? "PAYMENT RECEIPT"
        : "CERTIFICATE";

  const pdfBuffer = buildDemoWatermarkedPdf({
    docType: docTypeLabel,
    refCode: doc.refCode,
    title: doc.title,
    recipientName: owner?.name ?? "Demo Participant",
    issuedDate: doc.createdAt,
    details: [
      `Document Type: ${docTypeLabel}`,
      `Status: ${doc.status} (Demo Sandbox)`,
      `Issuing Entity: ${doc.issuedBy}`,
      ...(doc.metaLine ? [`Details: ${doc.metaLine}`] : []),
      "Verification: Disabled for Demo Mode documents.",
      "Note: Actions inside Demo Mode never affect production records.",
    ],
  });

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${doc.refCode}.pdf"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    },
  });
}
