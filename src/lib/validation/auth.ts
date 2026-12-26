import { z } from "zod";

const emailField = z
  .string()
  .trim()
  .min(1, "Email address is required.")
  .max(254, "Email address is too long.")
  .toLowerCase()
  .pipe(z.email("Please enter a valid email address."));

const phoneField = z
  .string()
  .trim()
  .min(7, "Please enter a valid phone number.")
  .max(24, "Phone number is too long.")
  .regex(/^[+0-9()\-\s]+$/, "Phone number contains invalid characters.");

export const strongPasswordSchema = z
  .string()
  .min(10, "Password must be at least 10 characters long.")
  .max(128, "Password must be 128 characters or fewer.")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
  .regex(/[a-z]/, "Password must include at least one lowercase letter.")
  .regex(/[0-9]/, "Password must include at least one number.")
  .regex(/[^A-Za-z0-9]/, "Password must include at least one special character.");

const optionalWebsiteField = z
  .string()
  .trim()
  .max(255, "Website URL is too long.")
  .optional()
  .or(z.literal(""))
  .refine(
    (value) => {
      if (!value) return true;
      try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Website must be a valid http(s) URL." }
  );

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required.").max(128),
  rememberMe: z.boolean().optional().default(false),
});

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const resetPasswordSchema = z
  .object({
    token: z
      .string()
      .trim()
      .min(32, "Reset token is invalid or incomplete.")
      .max(256, "Reset token is invalid."),
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const verifyEmailTokenSchema = z.object({
  token: z
    .string()
    .trim()
    .min(32, "Verification token is invalid or incomplete.")
    .max(256, "Verification token is invalid."),
});

// Public role-specific registration schemas.
// Notice ADMIN is strictly excluded from the discriminated union.
export const studentRegistrationSchema = z.object({
  accountType: z.literal("STUDENT"),
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: emailField,
  mobileNumber: phoneField,
  college: z.string().trim().min(2, "College name is required.").max(160),
  department: z.string().trim().min(2, "Department is required.").max(120),
  degree: z.string().trim().min(2, "Degree is required.").max(120),
  academicYear: z.string().trim().min(1, "Academic year is required.").max(40),
  skills: z.string().trim().min(2, "Please list your key skills.").max(500),
  areasOfInterest: z
    .string()
    .trim()
    .min(2, "Please share your areas of interest.")
    .max(500),
  password: strongPasswordSchema,
});

export const mentorRegistrationSchema = z.object({
  accountType: z.literal("MENTOR"),
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: emailField,
  mobileNumber: phoneField,
  qualification: z.string().trim().min(2, "Qualification is required.").max(160),
  institution: z
    .string()
    .trim()
    .min(2, "Institution or organization is required.")
    .max(160),
  areasOfExpertise: z
    .string()
    .trim()
    .min(2, "Please specify your areas of expertise.")
    .max(500),
  researchExperience: z
    .string()
    .trim()
    .min(10, "Please briefly describe your research experience.")
    .max(1500),
  password: strongPasswordSchema,
});

export const ambassadorRegistrationSchema = z.object({
  accountType: z.literal("AMBASSADOR"),
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: emailField,
  college: z.string().trim().min(2, "College name is required.").max(160),
  department: z.string().trim().min(2, "Department is required.").max(120),
  academicYear: z.string().trim().min(1, "Academic year is required.").max(40),
  motivation: z
    .string()
    .trim()
    .min(20, "Please share your motivation (at least 20 characters).")
    .max(1500),
  password: strongPasswordSchema,
});

export const partnerRegistrationSchema = z.object({
  accountType: z.literal("PARTNER"),
  organizationName: z
    .string()
    .trim()
    .min(2, "Organization name is required.")
    .max(160),
  contactPerson: z
    .string()
    .trim()
    .min(2, "Contact person name is required.")
    .max(120),
  email: emailField,
  phoneNumber: phoneField,
  organizationType: z
    .string()
    .trim()
    .min(2, "Organization type is required.")
    .max(120),
  website: optionalWebsiteField,
  password: strongPasswordSchema,
});

export const registrationSchema = z.discriminatedUnion("accountType", [
  studentRegistrationSchema,
  mentorRegistrationSchema,
  ambassadorRegistrationSchema,
  partnerRegistrationSchema,
]);

export type LoginInput = z.infer<typeof loginSchema>;
export type RegistrationInput = z.infer<typeof registrationSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
