import "server-only";

function pdfEscape(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, " ")
    .replaceAll("\\", "\\\\")
    .replaceAll("(", "\\(")
    .replaceAll(")", "\\)");
}

/**
 * Pure TypeScript PDF 1.4 generator with zero external dependencies.
 * Every generated document carries an unmistakable DEMO WATERMARK so it can
 * never be mistaken for an official EcoWeave Technologies credential.
 */
export function buildDemoWatermarkedPdf(params: {
  docType: "OFFER LETTER" | "CERTIFICATE" | "PAYMENT RECEIPT";
  refCode: string;
  title: string;
  recipientName: string;
  details: string[];
  issuedDate: string;
}): Buffer {
  const lines: string[] = [
    // Border frame
    "0.37 0.27 0.18 RG 1.5 w 36 36 523 770 re S",
    "0.90 0.87 0.82 RG 0.8 w 46 46 503 750 re S",
    // Top watermark banner
    "0.95 0.89 0.76 rg 46 742 503 54 re f",
    "BT /F2 13 Tf 0.49 0.18 0.13 rg 96 765 Td (DEMO PREVIEW - NOT AN OFFICIAL CREDENTIAL) Tj ET",
    // Large diagonal watermark text across center
    "q 0.707 0.707 -0.707 0.707 135 280 cm BT /F2 42 Tf 0.90 0.86 0.80 rg 0 0 Td (DEMO SAMPLE ONLY) Tj ET Q",
    // Header
    "BT /F2 18 Tf 0.12 0.10 0.07 rg 70 700 Td (ECOWEAVE TECHNOLOGIES) Tj ET",
    `BT /F1 11 Tf 0.49 0.37 0.27 rg 70 680 Td (SAMPLE ${pdfEscape(params.docType)}   |   REF: ${pdfEscape(params.refCode)}) Tj ET`,
    // Title
    `BT /F2 20 Tf 0.37 0.27 0.18 rg 70 628 Td (${pdfEscape(params.title.slice(0, 62))}) Tj ET`,
    // Recipient
    `BT /F1 12 Tf 0.12 0.10 0.07 rg 70 582 Td (Issued To: ${pdfEscape(params.recipientName)}) Tj ET`,
    `BT /F1 11 Tf 0.49 0.37 0.27 rg 70 562 Td (Date: ${pdfEscape(params.issuedDate)}   |   Environment: Isolated Interactive Demo) Tj ET`,
  ];

  let y = 515;
  for (const raw of params.details.slice(0, 12)) {
    lines.push(
      `BT /F1 11 Tf 0.12 0.10 0.07 rg 70 ${y} Td (${pdfEscape(raw.slice(0, 82))}) Tj ET`
    );
    y -= 24;
  }

  // Disclaimer footer
  lines.push(
    "0.85 0.80 0.73 RG 0.8 w 70 130 m 525 130 l S",
    "BT /F2 10 Tf 0.49 0.18 0.13 rg 70 108 Td (DISCLAIMER: Fictional demo output generated inside EcoWeave Demo Mode.) Tj ET",
    "BT /F1 9 Tf 0.49 0.37 0.27 rg 70 92 Td (This file carries zero academic, financial, or employment validity.) Tj ET"
  );

  const streamContent = lines.join("\n");
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >> endobj",
    "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj",
    `6 0 obj << /Length ${Buffer.byteLength(streamContent, "utf8")} >> stream\n${streamContent}\nendstream endobj`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += `${obj}\n`;
  }
  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, "utf8");
}
