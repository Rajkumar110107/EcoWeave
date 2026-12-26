import { z } from "zod";
import { ROLE_KEYS } from "@/lib/auth-shared";

export const notificationPreferenceSchema = z.object({
  inAppEnabled: z.boolean(),
  emailEnabled: z.boolean(),
  internshipEmails: z.boolean(),
  courseEmails: z.boolean(),
  researchEmails: z.boolean(),
  ambassadorEmails: z.boolean(),
  messageEmails: z.boolean(),
  announcementEmails: z.boolean(),
});

export const announcementUpsertSchema = z.object({
  title: z.string().trim().min(3, "Title is required.").max(180),
  body: z.string().trim().min(10, "Announcement body is required.").max(5000),
  targetRoles: z.array(z.enum(ROLE_KEYS)).default([]),
  targetUserIds: z.array(z.string().trim().min(1)).default([]),
  status: z.enum(["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  scheduledFor: z.string().optional().or(z.literal("")),
  sendEmails: z.boolean().default(false),
});

export const conversationCreateSchema = z.object({
  recipientId: z.string().trim().min(1, "Select a recipient."),
  subject: z.string().trim().max(180).optional().or(z.literal("")),
  body: z.string().trim().min(1, "Message cannot be empty.").max(4000),
  fileId: z.string().trim().optional().or(z.literal("")),
  isSupport: z.boolean().default(false),
});

export const messageSendSchema = z.object({
  body: z.string().trim().min(1, "Message cannot be empty.").max(4000),
  fileId: z.string().trim().optional().or(z.literal("")),
});

export const documentReviewSchema = z.object({
  verificationStatus: z.enum(["PENDING", "VERIFIED", "REJECTED"]),
  reviewNote: z.string().trim().max(1500).optional().or(z.literal("")),
});

export const supportTicketReplySchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
  assignedToId: z.string().trim().optional().or(z.literal("")),
  response: z.string().trim().max(4000).optional().or(z.literal("")),
  internalNote: z.string().trim().max(2000).optional().or(z.literal("")),
  isInternal: z.boolean().default(false),
});

export const DOCUMENT_CATEGORIES = [
  "PROFILE",
  "INTERNSHIP_APPLICATION",
  "INTERNSHIP_SUBMISSION",
  "COURSE_RESOURCE",
  "ASSIGNMENT_SUBMISSION",
  "RESEARCH_PROPOSAL",
  "RESEARCH_REPORT",
  "AMBASSADOR_EVIDENCE",
  "OFFICIAL_DOCUMENT",
  "GENERAL",
] as const;

export const ALLOWED_UPLOAD_CATEGORIES = new Set<string>(DOCUMENT_CATEGORIES);
