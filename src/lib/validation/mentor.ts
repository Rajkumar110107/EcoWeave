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

export const mentorProfileSchema = z.object({
  name: z.string().trim().min(2, "Full name is required.").max(120),
  mobileNumber: z
    .string()
    .trim()
    .min(7)
    .max(24)
    .regex(/^[+0-9()\-\s]+$/, "Invalid phone number.")
    .optional()
    .or(z.literal("")),
  bio: z.string().trim().max(1500).optional().or(z.literal("")),
  qualification: z.string().trim().max(200).optional().or(z.literal("")),
  education: z.string().trim().max(1500).optional().or(z.literal("")),
  institution: z.string().trim().max(200).optional().or(z.literal("")),
  experienceSummary: z.string().trim().max(2000).optional().or(z.literal("")),
  areasOfExpertise: z.string().trim().max(600).optional().or(z.literal("")),
  skills: z.string().trim().max(600).optional().or(z.literal("")),
  researchExperience: z.string().trim().max(2000).optional().or(z.literal("")),
  linkedinUrl: optionalUrl,
  website: optionalUrl,
});

export const mentorStudentNoteSchema = z.object({
  assignmentId: z.string().trim().min(1),
  content: z.string().trim().min(3, "Note cannot be empty.").max(2000),
});

export const mentorTaskUpdateSchema = z.object({
  title: z.string().trim().min(3).max(160).optional(),
  description: z.string().trim().min(10).max(3000).optional(),
  deliverableSpec: z.string().trim().max(1500).optional().or(z.literal("")),
  resourceUrl: optionalUrl,
  startDate: z.string().optional().or(z.literal("")),
  dueDate: z.string().optional().or(z.literal("")),
  status: z
    .enum([
      "TODO",
      "IN_PROGRESS",
      "SUBMITTED",
      "REVISION_REQUESTED",
      "APPROVED",
      "CANCELLED",
      "CLOSED",
    ])
    .optional(),
});

export const attendanceRecordSchema = z.object({
  assignmentId: z.string().trim().min(1),
  sessionDate: z.string().trim().min(1, "Session date is required."),
  sessionTitle: z.string().trim().min(2, "Session title is required.").max(140),
  status: z.enum(["PRESENT", "ABSENT", "EXCUSED"]),
  participationNote: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const mentorMessageSchema = z.object({
  assignmentId: z.string().trim().min(1),
  body: z.string().trim().min(1, "Message cannot be empty.").max(2500),
});

export const mentorAnnouncementSchema = z.object({
  internshipId: z.string().trim().min(1),
  title: z.string().trim().min(3, "Title is required.").max(160),
  body: z.string().trim().min(10, "Announcement body is required.").max(3000),
});
