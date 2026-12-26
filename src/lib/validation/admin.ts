import { z } from "zod";

export const adminUserPatchSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    isActive: z.boolean().optional(),
    isSuspended: z.boolean().optional(),
    suspensionReason: z.string().trim().max(1000).optional().or(z.literal("")),
    isVerifiedAccount: z.boolean().optional(),
    approvalStatus: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
    roleKey: z
      .enum(["STUDENT", "MENTOR", "AMBASSADOR", "PARTNER", "ADMIN"])
      .optional(),
    assignedRegion: z.string().trim().max(120).optional().or(z.literal("")),
    availabilityStatus: z.string().trim().max(100).optional().or(z.literal("")),
  })
  .refine(
    (data) =>
      !data.isSuspended ||
      (typeof data.suspensionReason === "string" &&
        data.suspensionReason.trim().length >= 5),
    {
      message: "Please provide a suspension reason (at least 5 characters).",
      path: ["suspensionReason"],
    }
  );

export const ambassadorReviewSchema = z.object({
  status: z.enum(["SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"]),
  assignedRegion: z.string().trim().max(120).optional().or(z.literal("")),
  responsibilities: z.string().trim().max(1500).optional().or(z.literal("")),
  adminNote: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const ambassadorCampaignSchema = z.object({
  title: z.string().trim().min(3, "Campaign title is required.").max(160),
  description: z.string().trim().min(10, "Description is required.").max(2500),
  region: z.string().trim().max(120).optional().or(z.literal("")),
  dueDate: z.string().optional().or(z.literal("")),
});

export const ambassadorReportReviewSchema = z.object({
  status: z.enum(["SUBMITTED", "REVIEWED", "APPROVED", "REVISION_REQUESTED"]),
  adminNote: z.string().trim().max(1000).optional().or(z.literal("")),
});
