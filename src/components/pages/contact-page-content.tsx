"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  Mail,
  MapPin,
  Send,
} from "lucide-react";
import { FadeIn } from "@/components/motion-primitives";
import { PageHero } from "@/components/page-hero";
import { cn } from "@/lib/utils";

type FormValues = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_VALUES: FormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = "Please enter your full name (at least 2 characters).";
  }

  if (!values.email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.subject.trim() || values.subject.trim().length < 3) {
    errors.subject = "Please provide a brief subject for your message.";
  }

  if (!values.message.trim() || values.message.trim().length < 12) {
    errors.message = "Please enter a message of at least 12 characters.";
  }

  return errors;
}

export function ContactPageContent() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const updateField = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (status === "error") {
      setStatus("idle");
      setSubmitError(null);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateForm(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus("error");
      setSubmitError(
        "Please review the highlighted fields below before submitting."
      );
      return;
    }

    setErrors({});
    setSubmitError(null);
    setStatus("submitting");

    window.setTimeout(() => {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setStatus("error");
        setSubmitError(
          "You appear to be offline. Please check your connection and try again."
        );
        return;
      }

      setStatus("success");
    }, 450);
  };

  const handleReset = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setSubmitError(null);
    setStatus("idle");
  };

  return (
    <>
      <PageHero
        breadcrumbLabel="Contact"
        eyebrow="Contact EcoWeave"
        title={
          <>
            Start a{" "}
            <span className="italic font-medium text-primary">
              thoughtful conversation
            </span>
          </>
        }
        description="Reach out with questions about internship tracks, online courses, research ideas, campus ambassador chapters, or academic collaboration."
      />

      <section className="border-b border-border bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Contact info placeholders */}
            <FadeIn className="space-y-6 lg:col-span-5">
              <div>
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-secondary">
                  Contact Information
                </p>
                <h2 className="mt-3 font-serif text-[2.15rem] font-semibold leading-tight text-espresso">
                  Reach our team
                </h2>
                <p className="mt-3 text-[0.95rem] leading-[1.76] text-secondary">
                  The details below are initial placeholder contacts while
                  EcoWeave Technologies finalizes official department addresses.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-4 rounded-2xl border border-border bg-background p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface text-primary border border-border">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-espresso/80">
                      General Inquiries
                    </p>
                    <a
                      href="mailto:hello@ecoweavetechnologies.org"
                      className="mt-1 block break-all text-[0.94rem] text-primary hover:underline underline-offset-4"
                    >
                      hello@ecoweavetechnologies.org
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-2xl border border-border bg-background p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface text-primary border border-border">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-espresso/80">
                      Academic &amp; Research Desk
                    </p>
                    <a
                      href="mailto:research@ecoweavetechnologies.org"
                      className="mt-1 block break-all text-[0.94rem] text-primary hover:underline underline-offset-4"
                    >
                      research@ecoweavetechnologies.org
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-2xl border border-border bg-background p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface text-primary border border-border">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-espresso/80">
                      Operating Format
                    </p>
                    <p className="mt-1 text-[0.93rem] leading-relaxed text-secondary">
                      Remote-first academic &amp; technology organization.
                      Official mailing address to be announced.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-2xl border border-border bg-background p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface text-primary border border-border">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-espresso/80">
                      Response Expectations
                    </p>
                    <p className="mt-1 text-[0.93rem] leading-relaxed text-secondary">
                      Messages are reviewed during regular academic working
                      days once official mail routing is active.
                    </p>
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* Contact Form */}
            <FadeIn delay={0.08} className="lg:col-span-7">
              <div className="rounded-2xl border border-border bg-background p-7 sm:p-10">
                <div className="border-b border-border pb-6">
                  <h2 className="font-serif text-[2rem] font-semibold leading-tight text-espresso">
                    Send a message
                  </h2>
                  <p className="mt-2 text-sm text-secondary">
                    All fields are required. Please include relevant context for
                    programme or research inquiries.
                  </p>
                </div>

                {status === "success" ? (
                  <div
                    role="status"
                    className="mt-8 rounded-2xl border border-border bg-surface p-8 text-center"
                  >
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-primary/20 bg-soft-beige text-primary">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <h3 className="font-serif text-[1.8rem] font-semibold text-espresso">
                      Message Received (Preview Mode)
                    </h3>
                    <p className="mx-auto mt-3 max-w-md text-[0.94rem] leading-[1.74] text-secondary">
                      Thank you,{" "}
                      <span className="font-semibold text-espresso">
                        {values.name}
                      </span>
                      . Your inquiry regarding{" "}
                      <span className="font-medium text-espresso">
                        &ldquo;{values.subject}&rdquo;
                      </span>{" "}
                      passed validation. Backend email delivery is not connected
                      yet, so no external email was transmitted.
                    </p>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="mt-7 inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-surface transition-colors hover:bg-espresso"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="mt-7 space-y-5"
                  >
                    {status === "error" && submitError && (
                      <div
                        role="alert"
                        className="flex items-start gap-3 rounded-xl border border-[#8E3B2E]/30 bg-[#FDF1EE] px-4 py-3.5 text-sm text-[#6B271D]"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary"
                        >
                          Name
                        </label>
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          value={values.name}
                          onChange={(e) => updateField("name", e.target.value)}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={
                            errors.name ? "contact-name-error" : undefined
                          }
                          placeholder="Your full name"
                          className={cn(
                            "w-full rounded-lg border bg-surface px-4 py-3 text-sm text-espresso placeholder:text-secondary/55 focus:outline-none focus:ring-2",
                            errors.name
                              ? "border-[#8E3B2E] focus:border-[#8E3B2E] focus:ring-[#8E3B2E]/20"
                              : "border-border focus:border-primary focus:ring-accent"
                          )}
                        />
                        {errors.name && (
                          <p
                            id="contact-name-error"
                            className="mt-1.5 text-xs font-medium text-[#7D2E22]"
                          >
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary"
                        >
                          Email
                        </label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          value={values.email}
                          onChange={(e) => updateField("email", e.target.value)}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={
                            errors.email ? "contact-email-error" : undefined
                          }
                          placeholder="you@institution.edu"
                          className={cn(
                            "w-full rounded-lg border bg-surface px-4 py-3 text-sm text-espresso placeholder:text-secondary/55 focus:outline-none focus:ring-2",
                            errors.email
                              ? "border-[#8E3B2E] focus:border-[#8E3B2E] focus:ring-[#8E3B2E]/20"
                              : "border-border focus:border-primary focus:ring-accent"
                          )}
                        />
                        {errors.email && (
                          <p
                            id="contact-email-error"
                            className="mt-1.5 text-xs font-medium text-[#7D2E22]"
                          >
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary"
                      >
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        value={values.subject}
                        onChange={(e) => updateField("subject", e.target.value)}
                        aria-invalid={Boolean(errors.subject)}
                        aria-describedby={
                          errors.subject ? "contact-subject-error" : undefined
                        }
                        placeholder="e.g., Internship inquiry, Research idea, Campus partnership"
                        className={cn(
                          "w-full rounded-lg border bg-surface px-4 py-3 text-sm text-espresso placeholder:text-secondary/55 focus:outline-none focus:ring-2",
                          errors.subject
                            ? "border-[#8E3B2E] focus:border-[#8E3B2E] focus:ring-[#8E3B2E]/20"
                            : "border-border focus:border-primary focus:ring-accent"
                        )}
                      />
                      {errors.subject && (
                        <p
                          id="contact-subject-error"
                          className="mt-1.5 text-xs font-medium text-[#7D2E22]"
                        >
                          {errors.subject}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={6}
                        value={values.message}
                        onChange={(e) => updateField("message", e.target.value)}
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={
                          errors.message ? "contact-message-error" : undefined
                        }
                        placeholder="Share your question, background, or proposal..."
                        className={cn(
                          "w-full resize-y rounded-lg border bg-surface px-4 py-3 text-sm leading-relaxed text-espresso placeholder:text-secondary/55 focus:outline-none focus:ring-2",
                          errors.message
                            ? "border-[#8E3B2E] focus:border-[#8E3B2E] focus:ring-[#8E3B2E]/20"
                            : "border-border focus:border-primary focus:ring-accent"
                        )}
                      />
                      {errors.message && (
                        <p
                          id="contact-message-error"
                          className="mt-1.5 text-xs font-medium text-[#7D2E22]"
                        >
                          {errors.message}
                        </p>
                      )}
                    </div>

                    <div className="flex items-start gap-2.5 rounded-lg border border-border bg-navbar px-4 py-3 text-xs leading-relaxed text-secondary">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>
                        Form preview mode: validation and confirmation states
                        are active. Connect your preferred email API or backend
                        endpoint when ready to deliver live messages.
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={status === "submitting"}
                      className="inline-flex w-full items-center justify-center gap-2.5 rounded-lg bg-primary px-6 py-3.5 text-[0.9rem] font-medium text-surface transition-colors hover:bg-espresso disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
                    >
                      <Send className="h-4 w-4" />
                      <span>
                        {status === "submitting"
                          ? "Sending..."
                          : "Send Message"}
                      </span>
                    </button>
                  </form>
                )}
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Helpful quick navigation */}
      <section className="bg-background py-16 sm:py-20">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-secondary">
            Explore Before Writing
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Internship Programmes", href: "/internships" },
              { label: "Online Courses", href: "/courses" },
              { label: "Research & Innovation", href: "/research" },
              { label: "Ambassador Programme", href: "/ambassador" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center justify-between rounded-xl border border-border bg-surface px-5 py-4 text-[0.9rem] font-medium text-espresso transition-colors hover:border-primary/50 hover:bg-soft-beige/60"
              >
                <span>{item.label}</span>
                <ArrowRight className="h-4 w-4 text-secondary transition-transform group-hover:translate-x-1 group-hover:text-primary" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
