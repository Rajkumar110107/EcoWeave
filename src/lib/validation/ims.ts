import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .max(255)
  .optional()
  .or(z.literal(""))
  .refine(
    (value) => {
      if (!value) return true;
      try {
        const u = new URL(value);
        return u.protocol === "http:" || u.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http(s) URL." }
  );

export const internshipUpsertSchema = z
  .object({
    title: z.string().trim().min(3, "Title is required.").max(160),
    domain: z.string().trim().min(2, "Domain is required.").max(100),
    summary: z.string().trim().min(10, "Short summary is required.").max(300),
    description: z.string().trim().min(20, "Description is required.").max(4000),
    eligibility: z.string().trim().min(10, "Eligibility is required.").max(2000),
    requiredSkills: z.string().trim().max(1000).optional().or(z.literal("")),
    durationLabel: z.string().trim().min(2, "Duration is required.").max(80),
    mode: z.enum(["Remote", "Hybrid", "On-site"]),
    location: z.string().trim().max(160).optional().or(z.literal("")),
    openings: z.coerce.number().int().min(1).max(1000),
    isPaid: z.boolean(),
    stipendAmount: z.coerce.number().min(0).max(1000000).optional(),
    stipendCurrency: z.string().trim().min(3).max(6).default("INR"),
    deadline: z.string().optional().or(z.literal("")),
    applicationQuestions: z.array(z.string().trim().min(3).max(300)).max(10).default([]),
    requiredDocuments: z.string().trim().max(1000).optional().or(z.literal("")),
    status: z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED", "ARCHIVED"]).default("DRAFT"),
    mentorIds: z.array(z.string().trim().min(1)).max(20).optional(),
  })
  .refine(
    (data) => !data.isPaid || (typeof data.stipendAmount === "number" && data.stipendAmount > 0),
    {
      message: "Paid internships must specify a stipend amount greater than 0.",
      path: ["stipendAmount"],
    }
  );

export const internshipStatusPatchSchema = z.object({
  status: z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED", "ARCHIVED"]),
});

export const internshipMentorLinkSchema = z.object({
  mentorIds: z.array(z.string().trim().min(1)).max(20),
});

export const applicationReviewSchema = z.object({
  status: z
    .enum([
      "SUBMITTED",
      "UNDER_REVIEW",
      "SHORTLISTED",
      "SELECTED",
      "REJECTED",
      "WITHDRAWN",
    ])
    .optional(),
  decisionNote: z.string().trim().max(1500).optional().or(z.literal("")),
  internalNotes: z.string().trim().max(2500).optional().or(z.literal("")),
  infoRequested: z.boolean().optional(),
  infoRequestMessage: z.string().trim().max(1500).optional().or(z.literal("")),
});

export const mentorAssignmentSchema = z.object({
  applicationId: z.string().trim().min(1, "Application is required."),
  mentorId: z.string().trim().min(1, "Mentor is required."),
});

export const imsTaskSchema = z.object({
  internshipId: z.string().trim().min(1),
  studentId: z.string().trim().optional().or(z.literal("")),
  title: z.string().trim().min(3, "Task title is required.").max(160),
  description: z.string().trim().min(10, "Task description is required.").max(3000),
  deliverableSpec: z.string().trim().max(1500).optional().or(z.literal("")),
  resourceUrl: optionalUrl,
  resourceFileId: z.string().trim().optional().or(z.literal("")),
  startDate: z.string().optional().or(z.literal("")),
  dueDate: z.string().optional().or(z.literal("")),
});

export const imsMilestoneSchema = z.object({
  internshipId: z.string().trim().min(1),
  studentId: z.string().trim().optional().or(z.literal("")),
  title: z.string().trim().min(3, "Milestone title is required.").max(160),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  dueDate: z.string().optional().or(z.literal("")),
  orderIndex: z.coerce.number().int().min(0).max(100).default(0),
});

export const imsMilestonePatchSchema = z.object({
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]),
});

export const imsSubmissionSchema = z.object({
  taskId: z.string().trim().min(1),
  notes: z.string().trim().min(5, "Add brief submission notes.").max(2500),
  deliverableUrl: optionalUrl,
  fileId: z.string().trim().optional().or(z.literal("")),
});

export const imsSubmissionReviewSchema = z.object({
  status: z.enum(["APPROVED", "REVISION_REQUESTED"]),
  content: z.string().trim().min(5, "Please provide feedback.").max(2500),
  performanceNote: z.string().trim().max(1000).optional().or(z.literal("")),
  attendanceStatus: z.enum(["PRESENT", "ABSENT", "EXCUSED"]).optional(),
});

export const mentorNoteSchema = z.object({
  assignmentId: z.string().trim().min(1),
  content: z.string().trim().min(5, "Feedback note is required.").max(2500),
  performanceNote: z.string().trim().max(1000).optional().or(z.literal("")),
  attendanceStatus: z.enum(["PRESENT", "ABSENT", "EXCUSED"]).optional(),
});

export const internshipEvaluationSchema = z.object({
  assignmentId: z.string().trim().min(1),
  technicalScore: z.coerce.number().int().min(1).max(10),
  communicationScore: z.coerce.number().int().min(1).max(10),
  reliabilityScore: z.coerce.number().int().min(1).max(10),
  teamworkScore: z.coerce.number().int().min(1).max(10).optional(),
  problemSolvingScore: z.coerce.number().int().min(1).max(10).optional(),
  initiativeScore: z.coerce.number().int().min(1).max(10).optional(),
  strengths: z.string().trim().max(1500).optional().or(z.literal("")),
  improvementAreas: z.string().trim().max(1500).optional().or(z.literal("")),
  overallSummary: z.string().trim().min(20, "Provide a thorough summary (20+ chars).").max(3000),
  recommendedForCompletion: z.boolean(),
});

export const completionDecisionSchema = z.object({
  completionId: z.string().trim().min(1),
  decision: z.enum(["APPROVED", "CHANGES_REQUESTED", "REJECTED"]),
  adminNote: z.string().trim().max(2000).optional().or(z.literal("")),
});
