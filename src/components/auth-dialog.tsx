"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, X } from "lucide-react";
import { BrandLogoMark } from "@/components/brand-mark";
import type { AuthMode } from "@/components/auth-context";
import { cn } from "@/lib/utils";

type AuthDialogProps = {
  isOpen: boolean;
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onClose: () => void;
};

export function AuthDialog({
  isOpen,
  mode,
  onModeChange,
  onClose,
}: AuthDialogProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [interest, setInterest] = useState("Internship Programmes");
  const [submittedMode, setSubmittedMode] = useState<AuthMode | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleSwitchMode = (nextMode: AuthMode) => {
    setSubmittedMode(null);
    onModeChange(nextMode);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmittedMode(mode);
  };

  const handleClose = () => {
    setSubmittedMode(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-dialog-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={handleClose}
            className="absolute inset-0 bg-espresso/45 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_24px_64px_-20px_rgba(31,25,18,0.28)]"
          >
            <div className="flex items-start justify-between border-b border-border bg-navbar px-6 py-5">
              <div className="flex items-center gap-3">
                <BrandLogoMark className="h-8 w-8" />
                <div>
                  <h3
                    id="auth-dialog-title"
                    className="font-serif text-2xl font-semibold leading-none text-espresso"
                  >
                    {mode === "login" ? "Member Sign In" : "Create Your Profile"}
                  </h3>
                  <p className="mt-1.5 text-xs text-secondary">
                    EcoWeave Technologies Academic Portal
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close dialog"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-secondary transition-colors hover:border-border hover:bg-soft-beige hover:text-espresso"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6">
              <div className="mb-6 grid grid-cols-2 rounded-xl border border-border bg-background p-1">
                {(["login", "register"] as const).map((tab) => {
                  const active = mode === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => handleSwitchMode(tab)}
                      className={cn(
                        "rounded-lg py-2 text-xs font-semibold tracking-wide transition-all",
                        active
                          ? "bg-primary text-surface shadow-xs"
                          : "text-secondary hover:text-espresso"
                      )}
                    >
                      {tab === "login" ? "Login" : "Register"}
                    </button>
                  );
                })}
              </div>

              {submittedMode ? (
                <div className="rounded-xl border border-border bg-soft-beige/70 p-5 text-center">
                  <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-primary/20 bg-surface text-primary">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <h4 className="font-serif text-xl font-semibold text-espresso">
                    {submittedMode === "login"
                      ? "Portal Access Preview"
                      : "Interest Noted"}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-secondary">
                    {submittedMode === "login"
                      ? "The EcoWeave member portal is being prepared for upcoming cohorts. No account credentials were stored."
                      : `Thank you for your interest in ${interest}. Online account enrollment will open directly through this portal.`}
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-espresso"
                  >
                    Return to Homepage
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {mode === "register" && (
                    <div>
                      <label
                        htmlFor="auth-name"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary"
                      >
                        Full Name
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(event) => setFullName(event.target.value)}
                        placeholder="Enter your full name"
                        className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso placeholder:text-secondary/55 focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary"
                    >
                      Email Address
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@institution.edu"
                      className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso placeholder:text-secondary/55 focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary"
                    >
                      Password
                    </label>
                    <input
                      id="auth-password"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso placeholder:text-secondary/55 focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>

                  {mode === "register" && (
                    <div>
                      <label
                        htmlFor="auth-interest"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary"
                      >
                        Primary Interest
                      </label>
                      <select
                        id="auth-interest"
                        value={interest}
                        onChange={(event) => setInterest(event.target.value)}
                        className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent"
                      >
                        <option>Internship Programmes</option>
                        <option>Online Learning</option>
                        <option>Research &amp; Innovation</option>
                        <option>Student Ambassador Programme</option>
                      </select>
                    </div>
                  )}

                  <div className="flex items-start gap-2.5 rounded-lg border border-border bg-navbar px-3.5 py-2.5 text-xs leading-relaxed text-secondary">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>
                      Preview mode: full portal authentication is planned for
                      the upcoming release. Submissions are not persisted.
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-espresso"
                  >
                    {mode === "login" ? "Continue to Sign In" : "Register Interest"}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
