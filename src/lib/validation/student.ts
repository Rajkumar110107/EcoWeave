import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .max(255, "URL is too long.")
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
    { message: "Enter a valid http(s) URL." }
  );

export const studentProfileSchema = z.object({
  name: z.string().trim().min(2, "Full name is required.").max(120),
  mobileNumber: z
    .string()
    .trim()
    .min(7, "Enter a valid mobile number.")
    .max(24)
    .regex(/^[+0-9()\-\s]+$/, "Invalid phone number characters.")
    .optional()
    .or(z.literal("")),
  college: z.string().trim().max(160).optional().or(z.literal("")),
  department: z.string().trim().max(120).optional().or(z.literal("")),
  degree: z.string().trim().max(120).optional().or(z.literal("")),
  academicYear: z.string().trim().max(40).optional().or(z.literal("")),
  skills: z.string().trim().max(600).optional().or(z.literal("")),
  areasOfInterest: z.string().trim().max(600).optional().or(z.literal("")),
  bio: z.string().trim().max(1200).optional().or(z.literal("")),
  projectsSummary: z.string().trim().max(2000).optional().or(z.literal("")),
  experienceSummary: z.string().trim().max(2000).optional().or(z.literal("")),
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  website: optionalUrl,
});

export const studentSettingsSchema = z.object({
  emailNotifications: z.boolean(),
  deadlineReminders: z.boolean(),
});

export const internshipApplicationSchema = z.object({
  internshipId: z.string().trim().min(1, "Internship ID is required."),
  coverNote: z
    .string()
    .trim()
    .min(20, "Please share a brief motivation note (at least 20 characters).")
    .max(2000),
  answers: z.record(z.string(), z.string().max(1500)).optional(),
  resumeFileId: z.string().trim().optional().or(z.literal("")),
});

export const withdrawApplicationSchema = z.object({
  applicationId: z.string().trim().min(1),
});

export const projectSubmissionSchema = z.object({
  projectId: z.string().trim().min(1),
  notes: z.string().trim().min(5, "Add brief submission notes.").max(2000),
  deliverableUrl: optionalUrl,
  fileId: z.string().trim().optional().or(z.literal("")),
});

export const lessonProgressSchema = z.object({
  lessonId: z.string().trim().min(1),
  isCompleted: z.boolean(),
});

export const assignmentSubmissionSchema = z.object({
  assignmentId: z.string().trim().min(1),
  responseText: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters in your submission.")
    .max(4000),
  fileId: z.string().trim().optional().or(z.literal("")),
});

export const assessmentAttemptSchema = z.object({
  assessmentId: z.string().trim().min(1),
  answers: z.record(z.string(), z.number().int().min(0).max(10)),
});

export const researchIdeaSchema = z.object({
  title: z.string().trim().min(4, "Title must be at least 4 characters.").max(160),
  domain: z.string().trim().min(2, "Select or enter a domain.").max(100),
  summary: z
    .string()
    .trim()
    .min(25, "Please summarize your idea (at least 25 characters).")
    .max(2500),
  methodology: z.string().trim().max(2000).optional().or(z.literal("")),
});

export const researchJoinSchema = z.object({
  researchId: z.string().trim().min(1),
  statement: z
    .string()
    .trim()
    .min(20, "Share a short statement of interest (at least 20 characters).")
    .max(1500),
});

export const ambassadorApplicationSchema = z.object({
  college: z.string().trim().min(2, "College name is required.").max(160),
  department: z.string().trim().min(2, "Department is required.").max(120),
  academicYear: z.string().trim().min(1, "Academic year is required.").max(40),
  motivation: z
    .string()
    .trim()
    .min(25, "Share your motivation (at least 25 characters).")
    .max(2000),
});

export const supportTicketSchema = z.object({
  subject: z.string().trim().min(3, "Subject is required.").max(160),
  category: z.enum([
    "Internships",
    "Courses & Learning",
    "Research",
    "Payments & Receipts",
    "Documents & Certificates",
    "Technical Issue",
    "General",
  ]),
  message: z
    .string()
    .trim()
    .min(15, "Please describe your question (at least 15 characters).")
    .max(2500),
});
