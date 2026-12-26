import type {
  ApplicationStatus,
  DocumentType,
  IdeaStatus,
  MilestoneStatus,
  PaymentStatus,
  ProjectStatus,
  ResearchJoinStatus,
  SupportTicketStatus,
} from "@prisma/client";

export type StudentNavItem = {
  label: string;
  href: string;
  icon:
    | "layout"
    | "user"
    | "compass"
    | "file-check"
    | "briefcase"
    | "folder"
    | "book"
    | "graduation"
    | "flask"
    | "lightbulb"
    | "users"
    | "credit-card"
    | "files"
    | "id-card"
    | "award"
    | "bell"
    | "life-buoy"
    | "settings";
  group: "Overview" | "Programmes" | "Research & Growth" | "Credentials" | "Account";
};

export const STUDENT_NAV_ITEMS: StudentNavItem[] = [
  { label: "Dashboard", href: "/student/dashboard", icon: "layout", group: "Overview" },
  { label: "My Profile", href: "/student/profile", icon: "user", group: "Overview" },

  { label: "Browse Internships", href: "/student/internships", icon: "compass", group: "Programmes" },
  { label: "My Applications", href: "/student/applications", icon: "file-check", group: "Programmes" },
  { label: "My Internship", href: "/student/my-internship", icon: "briefcase", group: "Programmes" },
  { label: "My Projects", href: "/student/projects", icon: "folder", group: "Programmes" },
  { label: "Online Courses", href: "/student/courses", icon: "book", group: "Programmes" },
  { label: "My Courses", href: "/student/my-courses", icon: "graduation", group: "Programmes" },
  { label: "Assessments", href: "/student/assessments", icon: "file-check", group: "Programmes" },
  { label: "My Learning", href: "/student/learning", icon: "book", group: "Programmes" },

  { label: "Research Hub", href: "/student/research", icon: "flask", group: "Research & Growth" },
  { label: "Idea Bank", href: "/student/idea-bank", icon: "lightbulb", group: "Research & Growth" },
  { label: "Student Ambassador", href: "/student/ambassador", icon: "users", group: "Research & Growth" },
  { label: "Ambassador Apply", href: "/ambassador/apply", icon: "award", group: "Research & Growth" },

  { label: "Payments", href: "/student/payments", icon: "credit-card", group: "Credentials" },
  { label: "My Documents", href: "/student/documents", icon: "files", group: "Credentials" },
  { label: "My ID Card", href: "/student/id-card", icon: "id-card", group: "Credentials" },
  { label: "My Certificates", href: "/student/certificates", icon: "award", group: "Credentials" },
  { label: "Course Certificates", href: "/student/my-certificates", icon: "award", group: "Credentials" },

  { label: "Notifications", href: "/notifications", icon: "bell", group: "Account" },
  { label: "Messages", href: "/messages", icon: "users", group: "Account" },
  { label: "Document Centre", href: "/documents", icon: "files", group: "Account" },
  { label: "Support", href: "/student/support", icon: "life-buoy", group: "Account" },
  { label: "Settings", href: "/student/settings", icon: "settings", group: "Account" },
];

export type ProfileCompletionInput = {
  name: string | null;
  emailVerified: Date | null;
  mobileNumber?: string | null;
  college?: string | null;
  department?: string | null;
  degree?: string | null;
  academicYear?: string | null;
  skills?: string | null;
  areasOfInterest?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  projectsSummary?: string | null;
};

export function calculateProfileCompletion(input: ProfileCompletionInput): number {
  const checks = [
    Boolean(input.name?.trim()),
    Boolean(input.emailVerified),
    Boolean(input.mobileNumber?.trim()),
    Boolean(input.college?.trim()),
    Boolean(input.department?.trim()),
    Boolean(input.degree?.trim()),
    Boolean(input.academicYear?.trim()),
    Boolean(input.skills?.trim()),
    Boolean(input.areasOfInterest?.trim()),
    Boolean(input.bio?.trim()),
    Boolean(input.avatarUrl?.trim()),
    Boolean(input.projectsSummary?.trim()),
  ];

  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
}

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatCurrency(amountCents: number, currency = "INR"): string {
  const amount = amountCents / 100;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function getStatusBadgeClasses(
  status:
    | ApplicationStatus
    | ProjectStatus
    | MilestoneStatus
    | ResearchJoinStatus
    | IdeaStatus
    | PaymentStatus
    | SupportTicketStatus
    | string
): string {
  switch (status) {
    case "SELECTED":
    case "COMPLETED":
    case "APPROVED":
    case "VERIFIED":
    case "RESOLVED":
    case "REVIEWED":
      return "border-primary/30 bg-champagne/80 text-espresso";
    case "SHORTLISTED":
    case "IN_PROGRESS":
    case "UNDER_REVIEW":
    case "SUBMITTED":
      return "border-secondary/30 bg-soft-beige text-primary";
    case "REJECTED":
    case "FAILED":
    case "REVISION_REQUESTED":
      return "border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]";
    case "DRAFT":
    case "WITHDRAWN":
    case "CLOSED":
    case "ARCHIVED":
    case "NOT_STARTED":
    case "PENDING":
    case "OPEN":
    default:
      return "border-border bg-background text-secondary";
  }
}

export function formatEnumLabel(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  OFFER_LETTER: "Offer Letter",
  ONBOARDING_DOCUMENT: "Onboarding Document",
  PAYMENT_RECEIPT: "Payment Receipt",
  COURSE_CERTIFICATE: "Course Certificate",
  INTERNSHIP_CERTIFICATE: "Internship Completion Certificate",
  AMBASSADOR_CERTIFICATE: "Student Ambassador Certificate",
};

export function sanitizeInternalHref(href: string | null | undefined): string {
  if (!href || !href.startsWith("/") || href.startsWith("//")) {
    return "/student/dashboard";
  }
  return href;
}
