"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Microscope,
  Users,
} from "lucide-react";
import { PasswordInput } from "@/components/auth/password-input";
import type { PublicRoleKey } from "@/lib/auth-shared";
import { registrationSchema } from "@/lib/validation/auth";
import { cn } from "@/lib/utils";

const ROLE_OPTIONS: Array<{
  key: PublicRoleKey;
  label: string;
  hint: string;
  icon: typeof GraduationCap;
}> = [
  { key: "STUDENT", label: "Student", hint: "Internships & courses", icon: GraduationCap },
  { key: "MENTOR", label: "Mentor", hint: "Guide & review", icon: Microscope },
  { key: "AMBASSADOR", label: "Student Ambassador", hint: "Campus chapter", icon: Users },
  { key: "PARTNER", label: "Industry Partner", hint: "Collaborate", icon: Building2 },
];

type FormState = Record<string, string>;

const INITIAL_STATE: FormState = {
  fullName: "",
  email: "",
  mobileNumber: "",
  college: "",
  department: "",
  degree: "",
  academicYear: "",
  skills: "",
  areasOfInterest: "",
  qualification: "",
  institution: "",
  areasOfExpertise: "",
  researchExperience: "",
  motivation: "",
  organizationName: "",
  contactPerson: "",
  phoneNumber: "",
  organizationType: "",
  website: "",
  password: "",
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 text-xs font-medium text-[#7D2E22]">{message}</p>
  );
}

export function RegisterForm() {
  const [accountType, setAccountType] = useState<PublicRoleKey>("STUDENT");
  const [values, setValues] = useState<FormState>(INITIAL_STATE);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{
    message: string;
    verificationEmailSent: boolean;
  } | null>(null);

  const setField = (key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (formError) setFormError(null);
  };

  const buildPayload = () => {
    if (accountType === "STUDENT") {
      return {
        accountType,
        fullName: values.fullName,
        email: values.email,
        mobileNumber: values.mobileNumber,
        college: values.college,
        department: values.department,
        degree: values.degree,
        academicYear: values.academicYear,
        skills: values.skills,
        areasOfInterest: values.areasOfInterest,
        password: values.password,
      };
    }
    if (accountType === "MENTOR") {
      return {
        accountType,
        fullName: values.fullName,
        email: values.email,
        mobileNumber: values.mobileNumber,
        qualification: values.qualification,
        institution: values.institution,
        areasOfExpertise: values.areasOfExpertise,
        researchExperience: values.researchExperience,
        password: values.password,
      };
    }
    if (accountType === "AMBASSADOR") {
      return {
        accountType,
        fullName: values.fullName,
        email: values.email,
        college: values.college,
        department: values.department,
        academicYear: values.academicYear,
        motivation: values.motivation,
        password: values.password,
      };
    }
    return {
      accountType,
      organizationName: values.organizationName,
      contactPerson: values.contactPerson,
      email: values.email,
      phoneNumber: values.phoneNumber,
      organizationType: values.organizationType,
      website: values.website,
      password: values.password,
    };
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const payload = buildPayload();
    const parsed = registrationSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      setFormError("Please review the highlighted fields before continuing.");
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const body = (await response.json()) as {
        message?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
        verificationEmailSent?: boolean;
      };

      if (!response.ok) {
        if (body.fieldErrors) setFieldErrors(body.fieldErrors);
        setFormError(body.error ?? "Registration could not be completed.");
        setSubmitting(false);
        return;
      }

      setSuccessInfo({
        message:
          body.message ?? "Your EcoWeave account has been created successfully.",
        verificationEmailSent: Boolean(body.verificationEmailSent),
      });
      setSubmitting(false);
    } catch {
      setFormError("Network error while submitting registration. Please try again.");
      setSubmitting(false);
    }
  };

  const inputClass = (name: string) =>
    cn(
      "w-full rounded-lg border bg-background px-3.5 py-2.5 text-sm text-espresso placeholder:text-secondary/55 focus:outline-none focus:ring-2",
      fieldErrors[name]
        ? "border-[#8E3B2E] focus:border-[#8E3B2E] focus:ring-[#8E3B2E]/20"
        : "border-border focus:border-primary focus:ring-accent"
    );

  if (successInfo) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-8 text-center shadow-[0_24px_60px_-30px_rgba(31,25,18,0.2)] sm:p-10">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-primary/20 bg-soft-beige text-primary">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h1 className="font-serif text-[2rem] font-semibold text-espresso">
          Account Created
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-secondary">
          {successInfo.message}
        </p>
        {!successInfo.verificationEmailSent && (
          <p className="mx-auto mt-3 max-w-md rounded-lg border border-border bg-navbar px-4 py-2.5 text-xs text-secondary">
            Tip: Configure <code className="font-mono text-espresso">RESEND_API_KEY</code> and{" "}
            <code className="font-mono text-espresso">EMAIL_FROM</code> to deliver live verification links.
          </p>
        )}
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-espresso"
          >
            <span>Proceed to Sign In</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-[0_24px_60px_-30px_rgba(31,25,18,0.2)] sm:p-9">
      <div className="mb-6">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-secondary">
          Join EcoWeave
        </p>
        <h1 className="mt-2 font-serif text-[2.1rem] font-semibold leading-tight text-espresso">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-secondary">
          Select your role to complete the tailored registration form. Administrator accounts are provisioned securely offline.
        </p>
      </div>

      {/* Account type selector */}
      <div
        role="radiogroup"
        aria-label="Account type"
        className="mb-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
      >
        {ROLE_OPTIONS.map((option) => {
          const Icon = option.icon;
          const active = accountType === option.key;
          return (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                setAccountType(option.key);
                setFieldErrors({});
                setFormError(null);
              }}
              className={cn(
                "flex flex-col items-start rounded-xl border p-3 text-left transition-all",
                active
                  ? "border-primary bg-soft-beige/80 shadow-xs"
                  : "border-border bg-background hover:border-secondary/60"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4",
                  active ? "text-primary" : "text-secondary"
                )}
              />
              <span className="mt-2 text-xs font-semibold text-espresso leading-tight">
                {option.label}
              </span>
              <span className="mt-0.5 text-[0.68rem] text-secondary">
                {option.hint}
              </span>
            </button>
          );
        })}
      </div>

      {formError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#8E3B2E]/30 bg-[#FDF1EE] px-4 py-3 text-sm text-[#6B271D]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {accountType === "STUDENT" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-fullName" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Full Name
              </label>
              <input id="reg-fullName" type="text" value={values.fullName} onChange={(e) => setField("fullName", e.target.value)} placeholder="Your full name" className={inputClass("fullName")} />
              <FieldError message={fieldErrors.fullName} />
            </div>
            <div>
              <label htmlFor="reg-email" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Email
              </label>
              <input id="reg-email" type="email" value={values.email} onChange={(e) => setField("email", e.target.value)} placeholder="you@college.edu" className={inputClass("email")} />
              <FieldError message={fieldErrors.email} />
            </div>
            <div>
              <label htmlFor="reg-mobile" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Mobile Number
              </label>
              <input id="reg-mobile" type="tel" value={values.mobileNumber} onChange={(e) => setField("mobileNumber", e.target.value)} placeholder="+91 98765 43210" className={inputClass("mobileNumber")} />
              <FieldError message={fieldErrors.mobileNumber} />
            </div>
            <div>
              <label htmlFor="reg-college" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                College
              </label>
              <input id="reg-college" type="text" value={values.college} onChange={(e) => setField("college", e.target.value)} placeholder="Institution name" className={inputClass("college")} />
              <FieldError message={fieldErrors.college} />
            </div>
            <div>
              <label htmlFor="reg-department" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Department
              </label>
              <input id="reg-department" type="text" value={values.department} onChange={(e) => setField("department", e.target.value)} placeholder="e.g., Computer Science" className={inputClass("department")} />
              <FieldError message={fieldErrors.department} />
            </div>
            <div>
              <label htmlFor="reg-degree" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Degree
              </label>
              <input id="reg-degree" type="text" value={values.degree} onChange={(e) => setField("degree", e.target.value)} placeholder="e.g., B.Tech / M.Sc" className={inputClass("degree")} />
              <FieldError message={fieldErrors.degree} />
            </div>
            <div>
              <label htmlFor="reg-year" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Academic Year
              </label>
              <select id="reg-year" value={values.academicYear} onChange={(e) => setField("academicYear", e.target.value)} className={inputClass("academicYear")}>
                <option value="">Select year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Postgraduate">Postgraduate</option>
                <option value="Recent Graduate">Recent Graduate</option>
              </select>
              <FieldError message={fieldErrors.academicYear} />
            </div>
            <div>
              <label htmlFor="reg-skills" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Skills
              </label>
              <input id="reg-skills" type="text" value={values.skills} onChange={(e) => setField("skills", e.target.value)} placeholder="e.g., Python, React, Data Analysis" className={inputClass("skills")} />
              <FieldError message={fieldErrors.skills} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="reg-interests" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Areas of Interest
              </label>
              <input id="reg-interests" type="text" value={values.areasOfInterest} onChange={(e) => setField("areasOfInterest", e.target.value)} placeholder="e.g., AI, IoT, Web Development, Sustainability" className={inputClass("areasOfInterest")} />
              <FieldError message={fieldErrors.areasOfInterest} />
            </div>
          </div>
        )}

        {accountType === "MENTOR" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-fullName" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Full Name
              </label>
              <input id="reg-fullName" type="text" value={values.fullName} onChange={(e) => setField("fullName", e.target.value)} placeholder="Your full name" className={inputClass("fullName")} />
              <FieldError message={fieldErrors.fullName} />
            </div>
            <div>
              <label htmlFor="reg-email" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Email
              </label>
              <input id="reg-email" type="email" value={values.email} onChange={(e) => setField("email", e.target.value)} placeholder="you@organization.org" className={inputClass("email")} />
              <FieldError message={fieldErrors.email} />
            </div>
            <div>
              <label htmlFor="reg-mobile" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Mobile Number
              </label>
              <input id="reg-mobile" type="tel" value={values.mobileNumber} onChange={(e) => setField("mobileNumber", e.target.value)} placeholder="+91 98765 43210" className={inputClass("mobileNumber")} />
              <FieldError message={fieldErrors.mobileNumber} />
            </div>
            <div>
              <label htmlFor="reg-qualification" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Qualification
              </label>
              <input id="reg-qualification" type="text" value={values.qualification} onChange={(e) => setField("qualification", e.target.value)} placeholder="e.g., Ph.D., M.Tech" className={inputClass("qualification")} />
              <FieldError message={fieldErrors.qualification} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="reg-institution" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Institution or Organization
              </label>
              <input id="reg-institution" type="text" value={values.institution} onChange={(e) => setField("institution", e.target.value)} placeholder="University, lab, or company" className={inputClass("institution")} />
              <FieldError message={fieldErrors.institution} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="reg-expertise" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Areas of Expertise
              </label>
              <input id="reg-expertise" type="text" value={values.areasOfExpertise} onChange={(e) => setField("areasOfExpertise", e.target.value)} placeholder="e.g., Machine Learning, Robotics, Bioinformatics" className={inputClass("areasOfExpertise")} />
              <FieldError message={fieldErrors.areasOfExpertise} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="reg-researchExp" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Research Experience
              </label>
              <textarea id="reg-researchExp" rows={3} value={values.researchExperience} onChange={(e) => setField("researchExperience", e.target.value)} placeholder="Briefly summarize your mentorship or research background..." className={inputClass("researchExperience")} />
              <FieldError message={fieldErrors.researchExperience} />
            </div>
          </div>
        )}

        {accountType === "AMBASSADOR" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-fullName" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Full Name
              </label>
              <input id="reg-fullName" type="text" value={values.fullName} onChange={(e) => setField("fullName", e.target.value)} placeholder="Your full name" className={inputClass("fullName")} />
              <FieldError message={fieldErrors.fullName} />
            </div>
            <div>
              <label htmlFor="reg-email" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Email
              </label>
              <input id="reg-email" type="email" value={values.email} onChange={(e) => setField("email", e.target.value)} placeholder="you@college.edu" className={inputClass("email")} />
              <FieldError message={fieldErrors.email} />
            </div>
            <div>
              <label htmlFor="reg-college" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                College
              </label>
              <input id="reg-college" type="text" value={values.college} onChange={(e) => setField("college", e.target.value)} placeholder="Institution name" className={inputClass("college")} />
              <FieldError message={fieldErrors.college} />
            </div>
            <div>
              <label htmlFor="reg-department" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Department
              </label>
              <input id="reg-department" type="text" value={values.department} onChange={(e) => setField("department", e.target.value)} placeholder="e.g., Electronics" className={inputClass("department")} />
              <FieldError message={fieldErrors.department} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="reg-year" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Academic Year
              </label>
              <select id="reg-year" value={values.academicYear} onChange={(e) => setField("academicYear", e.target.value)} className={inputClass("academicYear")}>
                <option value="">Select year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
              <FieldError message={fieldErrors.academicYear} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="reg-motivation" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Motivation for Joining
              </label>
              <textarea id="reg-motivation" rows={3} value={values.motivation} onChange={(e) => setField("motivation", e.target.value)} placeholder="Share how you hope to foster learning and community on your campus..." className={inputClass("motivation")} />
              <FieldError message={fieldErrors.motivation} />
            </div>
          </div>
        )}

        {accountType === "PARTNER" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-orgName" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Organization Name
              </label>
              <input id="reg-orgName" type="text" value={values.organizationName} onChange={(e) => setField("organizationName", e.target.value)} placeholder="Organization name" className={inputClass("organizationName")} />
              <FieldError message={fieldErrors.organizationName} />
            </div>
            <div>
              <label htmlFor="reg-contactPerson" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Contact Person
              </label>
              <input id="reg-contactPerson" type="text" value={values.contactPerson} onChange={(e) => setField("contactPerson", e.target.value)} placeholder="Representative name" className={inputClass("contactPerson")} />
              <FieldError message={fieldErrors.contactPerson} />
            </div>
            <div>
              <label htmlFor="reg-email" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Official Email
              </label>
              <input id="reg-email" type="email" value={values.email} onChange={(e) => setField("email", e.target.value)} placeholder="name@company.com" className={inputClass("email")} />
              <FieldError message={fieldErrors.email} />
            </div>
            <div>
              <label htmlFor="reg-phone" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Phone Number
              </label>
              <input id="reg-phone" type="tel" value={values.phoneNumber} onChange={(e) => setField("phoneNumber", e.target.value)} placeholder="+91 98765 43210" className={inputClass("phoneNumber")} />
              <FieldError message={fieldErrors.phoneNumber} />
            </div>
            <div>
              <label htmlFor="reg-orgType" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Organization Type
              </label>
              <select id="reg-orgType" value={values.organizationType} onChange={(e) => setField("organizationType", e.target.value)} className={inputClass("organizationType")}>
                <option value="">Select type</option>
                <option value="Technology Company">Technology Company</option>
                <option value="Research Lab">Research Lab</option>
                <option value="Academic Institution">Academic Institution</option>
                <option value="Startup">Startup</option>
                <option value="Non-Profit">Non-Profit</option>
              </select>
              <FieldError message={fieldErrors.organizationType} />
            </div>
            <div>
              <label htmlFor="reg-website" className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                Website
              </label>
              <input id="reg-website" type="url" value={values.website} onChange={(e) => setField("website", e.target.value)} placeholder="https://example.org" className={inputClass("website")} />
              <FieldError message={fieldErrors.website} />
            </div>
          </div>
        )}

        {/* Password field required for secure email+password authentication */}
        <div className="border-t border-border pt-4">
          <label
            htmlFor="reg-password"
            className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary"
          >
            Account Password
          </label>
          <PasswordInput
            id="reg-password"
            autoComplete="new-password"
            value={values.password}
            onChange={(e) => setField("password", e.target.value)}
            hasError={Boolean(fieldErrors.password)}
            placeholder="Min. 10 chars, upper, lower, number & symbol"
            className="bg-background"
          />
          <FieldError message={fieldErrors.password} />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="group inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-surface transition-colors hover:bg-espresso disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 border-t border-border pt-5 text-center text-sm text-secondary">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}
