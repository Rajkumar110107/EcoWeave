import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .url("Enter a valid URL starting with http:// or https://")
  .refine((val) => /^https?:\/\//i.test(val), {
    message: "Only http:// or https:// URLs are permitted.",
  })
  .max(400)
  .optional()
  .or(z.literal(""));

export const researchProjectUpsertSchema = z.object({
  title: z.string().trim().min(4, "Project title is required.").max(180),
  domain: z.string().trim().min(2, "Domain is required.").max(100),
  summary: z.string().trim().min(12, "Summary is required.").max(600),
  description: z.string().trim().min(20, "Description is required.").max(6000),
  objectives: z.string().trim().max(3000).optional().or(z.literal("")),
  eligibility: z.string().trim().max(2000).optional().or(z.literal("")),
  durationLabel: z.string().trim().max(80).optional().or(z.literal("")),
  participantLimit: z.coerce.number().int().min(1).max(500).optional().nullable(),
  mentorId: z.string().trim().optional().or(z.literal("")),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED", "COMPLETED"]).default("PUBLISHED"),
  isPublic: z.boolean().default(true),
  isOpen: z.boolean().default(true),
});

export const researchRequestReviewSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]),
});

export const researchMilestoneSchema = z.object({
  researchId: z.string().trim().min(1),
  title: z.string().trim().min(3).max(160),
  dueDate: z.string().optional().or(z.literal("")),
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]).optional(),
});

export const researchTaskSchema = z.object({
  researchId: z.string().trim().min(1),
  studentId: z.string().trim().optional().or(z.literal("")),
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(3000),
  dueDate: z.string().optional().or(z.literal("")),
});

export const researchProposalSchema = z.object({
  researchId: z.string().trim().min(1),
  title: z.string().trim().min(4).max(180),
  summary: z.string().trim().min(20).max(4000),
  fileId: z.string().trim().optional().or(z.literal("")),
});

export const researchSubmissionSchema = z.object({
  researchId: z.string().trim().min(1),
  title: z.string().trim().min(4).max(180),
  summary: z.string().trim().min(15).max(4000),
  fileId: z.string().trim().optional().or(z.literal("")),
});

export const researchSubmissionReviewSchema = z.object({
  status: z.enum(["APPROVED", "REVISION_REQUESTED", "PENDING_REVIEW"]),
  mentorFeedback: z.string().trim().min(5, "Please add constructive feedback.").max(3000),
});

export const researchEvaluationSchema = z.object({
  researchId: z.string().trim().min(1),
  studentId: z.string().trim().min(1),
  summary: z.string().trim().min(15).max(3000),
  score: z.coerce.number().int().min(0).max(100).optional().nullable(),
  recommendedForCompletion: z.boolean().default(false),
});

export const ideaBankUpsertSchema = z.object({
  id: z.string().trim().optional(),
  title: z.string().trim().min(4, "Title is required.").max(180),
  domain: z.string().trim().min(2, "Domain is required.").max(100),
  category: z.string().trim().max(100).optional().or(z.literal("")),
  problemStatement: z.string().trim().max(3000).optional().or(z.literal("")),
  proposedSolution: z.string().trim().max(3000).optional().or(z.literal("")),
  summary: z.string().trim().min(15, "Summary is required.").max(4000),
  methodology: z.string().trim().max(3000).optional().or(z.literal("")),
  fileId: z.string().trim().optional().or(z.literal("")),
  isDraft: z.boolean().default(false),
});

export const ideaBankReviewSchema = z.object({
  status: z.enum(["SUBMITTED", "UNDER_REVIEW", "REVISION_REQUESTED", "APPROVED", "REJECTED", "ARCHIVED"]),
  category: z.string().trim().max(100).optional().or(z.literal("")),
  reviewNote: z.string().trim().max(2000).optional().or(z.literal("")),
});

export const researchPublicationSchema = z.object({
  title: z.string().trim().min(5, "Publication title is required.").max(240),
  authors: z.string().trim().min(2, "Authors are required.").max(400),
  abstract: z.string().trim().min(20, "Abstract is required.").max(5000),
  domain: z.string().trim().min(2).max(100),
  publishedDate: z.string().optional().or(z.literal("")),
  references: z.string().trim().max(5000).optional().or(z.literal("")),
  doi: z.string().trim().max(120).optional().or(z.literal("")),
  externalUrl: optionalUrl,
  fileId: z.string().trim().optional().or(z.literal("")),
  isPublic: z.boolean().default(false),
});

export const ambassadorFullApplicationSchema = z.object({
  college: z.string().trim().min(2, "Institution name is required.").max(180),
  department: z.string().trim().min(2, "Department is required.").max(120),
  academicYear: z.string().trim().min(2, "Academic year is required.").max(60),
  skills: z.string().trim().max(500).optional().or(z.literal("")),
  interests: z.string().trim().max(500).optional().or(z.literal("")),
  leadershipExperience: z.string().trim().max(3000).optional().or(z.literal("")),
  motivation: z.string().trim().min(20, "Please share your motivation (at least 20 characters).").max(3000),
  socialLinks: z.string().trim().max(600).optional().or(z.literal("")),
  fileId: z.string().trim().optional().or(z.literal("")),
  isDraft: z.boolean().default(false),
});

export const ambassadorTaskCreateSchema = z.object({
  campaignId: z.string().trim().optional().or(z.literal("")),
  ambassadorId: z.string().trim().optional().or(z.literal("")),
  title: z.string().trim().min(3).max(180),
  instructions: z.string().trim().min(10).max(3000),
  deliverableSpec: z.string().trim().max(1000).optional().or(z.literal("")),
  dueDate: z.string().optional().or(z.literal("")),
});

export const ambassadorTaskSubmitSchema = z.object({
  submissionNote: z.string().trim().min(10, "Provide a brief activity summary.").max(3000),
  evidenceFileId: z.string().trim().optional().or(z.literal("")),
});

export const ambassadorTaskReviewSchema = z.object({
  status: z.enum(["TODO", "SUBMITTED", "REVISION_REQUESTED", "APPROVED", "CLOSED"]),
  adminFeedback: z.string().trim().max(2000).optional().or(z.literal("")),
});

export const ambassadorReportSubmitSchema = z.object({
  campaignId: z.string().trim().min(1, "Select a campaign."),
  summary: z.string().trim().min(15, "Provide an activity summary.").max(4000),
  eventsOrganized: z.string().trim().max(1000).optional().or(z.literal("")),
  outreachDetails: z.string().trim().max(3000).optional().or(z.literal("")),
  campaignResults: z.string().trim().max(3000).optional().or(z.literal("")),
  participantsCount: z.coerce.number().int().min(0).max(100000).default(0),
  evidenceFileId: z.string().trim().optional().or(z.literal("")),
});

export const ambassadorAchievementCreateSchema = z.object({
  ambassadorId: z.string().trim().min(1, "Select an ambassador."),
  title: z.string().trim().min(3).max(180),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  issueCertificate: z.boolean().default(false),
});
