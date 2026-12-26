import crypto from "node:crypto";

export function slugifyResearchTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return base || "research-project";
}

export function generateAmbassadorCertificateRef(): string {
  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `EW-AMB-${year}-${suffix}`;
}

export const RESEARCH_DOMAINS_LIST = [
  "Artificial Intelligence",
  "Machine Learning",
  "Data Science",
  "Sustainable Computing",
  "Internet of Things",
  "Robotics",
  "Cybersecurity",
  "Biotechnology",
  "Human-Centered EdTech",
  "Emerging Technologies",
] as const;
