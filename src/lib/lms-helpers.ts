import crypto from "node:crypto";

export function slugifyCourseTitle(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "course"
  );
}

export function generateCourseCertificateNumber(): string {
  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `EW-CRS-${year}-${suffix}`;
}

export function generateOrderRef(): string {
  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `EW-ORD-${year}-${suffix}`;
}
