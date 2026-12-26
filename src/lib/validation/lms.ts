import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .optional()
  .or(z.literal(""))
  .refine(
    (v) => {
      if (!v) return true;
      try {
        const u = new URL(v);
        return u.protocol === "http:" || u.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Enter a valid http(s) URL." }
  );

export const courseUpsertSchema = z
  .object({
    code: z.string().trim().min(2).max(24),
    title: z.string().trim().min(3, "Title is required.").max(160),
    category: z.string().trim().min(2, "Category is required.").max(100),
    subject: z.string().trim().max(100).optional().or(z.literal("")),
    thumbnailUrl: optionalUrl,
    level: z.enum(["Beginner", "Intermediate", "Advanced", "All Levels"]),
    format: z.string().trim().min(2).max(80),
    durationLabel: z.string().trim().max(80).optional().or(z.literal("")),
    summary: z.string().trim().min(10, "Summary is required.").max(320),
    description: z.string().trim().min(20, "Description is required.").max(5000),
    outcomes: z.string().trim().max(2500).optional().or(z.literal("")),
    prerequisites: z.string().trim().max(1500).optional().or(z.literal("")),
    tags: z.string().trim().max(400).optional().or(z.literal("")),
    isFree: z.boolean(),
    priceAmount: z.coerce.number().min(0).max(500000).optional(),
    currency: z.string().trim().min(3).max(6).default("INR"),
    enrollmentLimit: z.coerce.number().int().min(1).max(100000).optional().nullable(),
    instructorId: z.string().trim().optional().or(z.literal("")),
    status: z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED", "ARCHIVED"]).default("DRAFT"),
  })
  .refine(
    (d) => d.isFree || (typeof d.priceAmount === "number" && d.priceAmount > 0),
    {
      message: "Paid courses must specify a price greater than 0.",
      path: ["priceAmount"],
    }
  );

export const courseModuleSchema = z.object({
  courseId: z.string().trim().min(1),
  title: z.string().trim().min(2, "Module title is required.").max(160),
  description: z.string().trim().max(600).optional().or(z.literal("")),
  orderIndex: z.coerce.number().int().min(0).max(200).default(0),
  isDraft: z.boolean().default(false),
});

export const courseLessonSchema = z.object({
  courseId: z.string().trim().min(1),
  moduleId: z.string().trim().optional().or(z.literal("")),
  title: z.string().trim().min(2, "Lesson title is required.").max(160),
  lessonType: z.enum(["TEXT", "VIDEO", "PDF", "EXTERNAL_LINK"]).default("TEXT"),
  durationMinutes: z.coerce.number().int().min(1).max(600).default(20),
  content: z.string().trim().min(5, "Lesson content is required.").max(20000),
  videoUrl: optionalUrl,
  resourceUrl: optionalUrl,
  fileId: z.string().trim().optional().or(z.literal("")),
  orderIndex: z.coerce.number().int().min(0).max(500).default(0),
  isDraft: z.boolean().default(false),
});

export const lessonReorderSchema = z.object({
  lessonId: z.string().trim().min(1),
  direction: z.enum(["UP", "DOWN"]),
});

export const assessmentCreateSchema = z.object({
  courseId: z.string().trim().min(1),
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(5).max(500),
  passingScore: z.coerce.number().int().min(1).max(100).default(60),
  attemptLimit: z.coerce.number().int().min(1).max(20).optional().nullable(),
  dueDate: z.string().optional().or(z.literal("")),
  questions: z
    .array(
      z.object({
        type: z.enum(["MCQ", "TRUE_FALSE", "SHORT_ANSWER"]),
        prompt: z.string().trim().min(4).max(800),
        options: z.array(z.string().trim().min(1).max(300)).optional(),
        correctIndex: z.coerce.number().int().min(0).max(10).optional(),
        correctBoolean: z.boolean().optional(),
        points: z.coerce.number().int().min(1).max(20).default(1),
      })
    )
    .min(1),
});

export const gradeAttemptSchema = z.object({
  manualScore: z.coerce.number().int().min(0).max(100),
  instructorFeedback: z.string().trim().max(1500).optional().or(z.literal("")),
});

export const courseAnnouncementSchema = z.object({
  courseId: z.string().trim().min(1),
  title: z.string().trim().min(3).max(160),
  body: z.string().trim().min(10).max(3000),
});

export const createOrderSchema = z.object({
  courseId: z.string().trim().min(1),
});

export const verifyPaymentSchema = z.object({
  orderId: z.string().trim().min(1),
  razorpay_order_id: z.string().trim().min(1),
  razorpay_payment_id: z.string().trim().min(1),
  razorpay_signature: z.string().trim().min(1),
});
