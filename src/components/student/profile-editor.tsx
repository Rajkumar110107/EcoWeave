"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Loader2,
  Save,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ProfileInitial = {
  name: string;
  email: string;
  avatarUrl: string;
  mobileNumber: string;
  college: string;
  department: string;
  degree: string;
  academicYear: string;
  skills: string;
  areasOfInterest: string;
  bio: string;
  projectsSummary: string;
  experienceSummary: string;
  githubUrl: string;
  linkedinUrl: string;
  website: string;
};

export function ProfileEditor({ initial }: { initial: ProfileInitial }) {
  const router = useRouter();
  const [values, setValues] = useState<ProfileInitial>(initial);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const setField = (key: keyof ProfileInitial, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (status) setStatus(null);
  };

  const handleAvatarUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatus(null);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("purpose", "avatar");

    try {
      const response = await fetch("/api/student/upload", {
        method: "POST",
        body: formData,
      });
      const body = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !body.url) {
        setStatus({
          type: "error",
          text: body.error ?? "Could not upload profile photo.",
        });
      } else {
        setValues((prev) => ({ ...prev, avatarUrl: body.url! }));
        setStatus({ type: "success", text: "Profile photo updated." });
        router.refresh();
      }
    } catch {
      setStatus({ type: "error", text: "Upload failed due to a network error." });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setStatus(null);
    setFieldErrors({});

    try {
      const response = await fetch("/api/student/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const body = (await response.json()) as {
        message?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };
      if (!response.ok) {
        if (body.fieldErrors) setFieldErrors(body.fieldErrors);
        setStatus({
          type: "error",
          text: body.error ?? "Could not save profile changes.",
        });
      } else {
        setStatus({
          type: "success",
          text: body.message ?? "Profile updated successfully.",
        });
        router.refresh();
      }
    } catch {
      setStatus({ type: "error", text: "Network error while saving profile." });
    } finally {
      setSaving(false);
    }
  };

  const inputClass = (name: string) =>
    cn(
      "w-full rounded-lg border bg-background px-3.5 py-2.5 text-sm text-espresso placeholder:text-secondary/55 focus:outline-none focus:ring-2",
      fieldErrors[name]
        ? "border-[#8E3B2E] focus:border-[#8E3B2E] focus:ring-[#8E3B2E]/20"
        : "border-border focus:border-primary focus:ring-accent"
    );

  const initials =
    values.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") || "S";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {status && (
        <div
          role={status.type === "error" ? "alert" : "status"}
          className={cn(
            "flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm",
            status.type === "error"
              ? "border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]"
              : "border-primary/25 bg-soft-beige text-espresso"
          )}
        >
          {status.type === "error" ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      {/* Photo & Basic Info */}
      <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="mb-6 flex flex-col items-start gap-5 border-b border-border pb-6 sm:flex-row sm:items-center">
          <div className="relative">
            {values.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={values.avatarUrl}
                alt={values.name}
                className="h-20 w-20 rounded-2xl border border-border object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-border bg-soft-beige font-serif text-2xl font-semibold text-primary">
                {initials}
              </div>
            )}
          </div>
          <div>
            <h2 className="font-serif text-[1.45rem] font-semibold text-espresso">
              Profile Photo
            </h2>
            <p className="mt-0.5 text-xs text-secondary">
              Upload a JPEG, PNG, or WebP portrait (max 5 MB).
            </p>
            <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-espresso transition-colors hover:border-primary hover:bg-soft-beige">
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Camera className="h-3.5 w-3.5 text-primary" />
              )}
              <span>{uploading ? "Uploading..." : "Upload Photo"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarUpload}
                className="sr-only"
                disabled={uploading}
              />
            </label>
          </div>
        </div>

        <h2 className="mb-4 font-serif text-[1.5rem] font-semibold text-espresso">
          Personal &amp; Contact Details
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pf-name" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Full Name
            </label>
            <input id="pf-name" value={values.name} onChange={(e) => setField("name", e.target.value)} className={inputClass("name")} />
            {fieldErrors.name && <p className="mt-1 text-xs text-[#7D2E22]">{fieldErrors.name}</p>}
          </div>
          <div>
            <label htmlFor="pf-email" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Email (Read-only)
            </label>
            <input id="pf-email" value={values.email} disabled className="w-full rounded-lg border border-border bg-navbar px-3.5 py-2.5 text-sm text-secondary" />
          </div>
          <div>
            <label htmlFor="pf-mobile" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Mobile Number
            </label>
            <input id="pf-mobile" value={values.mobileNumber} onChange={(e) => setField("mobileNumber", e.target.value)} placeholder="+91 98765 43210" className={inputClass("mobileNumber")} />
            {fieldErrors.mobileNumber && <p className="mt-1 text-xs text-[#7D2E22]">{fieldErrors.mobileNumber}</p>}
          </div>
          <div>
            <label htmlFor="pf-website" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Portfolio Website
            </label>
            <input id="pf-website" type="url" value={values.website} onChange={(e) => setField("website", e.target.value)} placeholder="https://..." className={inputClass("website")} />
            {fieldErrors.website && <p className="mt-1 text-xs text-[#7D2E22]">{fieldErrors.website}</p>}
          </div>
          <div>
            <label htmlFor="pf-github" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              GitHub URL
            </label>
            <input id="pf-github" type="url" value={values.githubUrl} onChange={(e) => setField("githubUrl", e.target.value)} placeholder="https://github.com/username" className={inputClass("githubUrl")} />
          </div>
          <div>
            <label htmlFor="pf-linkedin" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              LinkedIn URL
            </label>
            <input id="pf-linkedin" type="url" value={values.linkedinUrl} onChange={(e) => setField("linkedinUrl", e.target.value)} placeholder="https://linkedin.com/in/username" className={inputClass("linkedinUrl")} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="pf-bio" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Short Bio
            </label>
            <textarea id="pf-bio" rows={3} value={values.bio} onChange={(e) => setField("bio", e.target.value)} placeholder="Introduce your academic focus and aspirations..." className={inputClass("bio")} />
          </div>
        </div>
      </section>

      {/* Academic Information */}
      <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <h2 className="mb-4 font-serif text-[1.5rem] font-semibold text-espresso">
          Academic Information
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pf-college" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              College / University
            </label>
            <input id="pf-college" value={values.college} onChange={(e) => setField("college", e.target.value)} className={inputClass("college")} />
          </div>
          <div>
            <label htmlFor="pf-dept" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Department
            </label>
            <input id="pf-dept" value={values.department} onChange={(e) => setField("department", e.target.value)} className={inputClass("department")} />
          </div>
          <div>
            <label htmlFor="pf-degree" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Degree
            </label>
            <input id="pf-degree" value={values.degree} onChange={(e) => setField("degree", e.target.value)} placeholder="B.Tech / M.Sc / B.Sc" className={inputClass("degree")} />
          </div>
          <div>
            <label htmlFor="pf-year" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Academic Year
            </label>
            <select id="pf-year" value={values.academicYear} onChange={(e) => setField("academicYear", e.target.value)} className={inputClass("academicYear")}>
              <option value="">Select year</option>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
              <option value="Postgraduate">Postgraduate</option>
              <option value="Recent Graduate">Recent Graduate</option>
            </select>
          </div>
        </div>
      </section>

      {/* Skills, Interests, Projects & Experience */}
      <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <h2 className="mb-4 font-serif text-[1.5rem] font-semibold text-espresso">
          Skills, Projects &amp; Experience
        </h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="pf-skills" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Technical Skills (comma-separated)
            </label>
            <input id="pf-skills" value={values.skills} onChange={(e) => setField("skills", e.target.value)} placeholder="Python, TypeScript, Data Analysis, SQL" className={inputClass("skills")} />
          </div>
          <div>
            <label htmlFor="pf-interests" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Areas of Interest
            </label>
            <input id="pf-interests" value={values.areasOfInterest} onChange={(e) => setField("areasOfInterest", e.target.value)} placeholder="Artificial Intelligence, Sustainable Computing, Robotics" className={inputClass("areasOfInterest")} />
          </div>
          <div>
            <label htmlFor="pf-projects" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Projects Summary
            </label>
            <textarea id="pf-projects" rows={4} value={values.projectsSummary} onChange={(e) => setField("projectsSummary", e.target.value)} placeholder="Summarize key academic or personal projects..." className={inputClass("projectsSummary")} />
          </div>
          <div>
            <label htmlFor="pf-exp" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Experience &amp; Leadership
            </label>
            <textarea id="pf-exp" rows={4} value={values.experienceSummary} onChange={(e) => setField("experienceSummary", e.target.value)} placeholder="Include internships, club leadership, lab roles, or volunteering..." className={inputClass("experienceSummary")} />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-surface transition-colors hover:bg-espresso disabled:opacity-70"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>{saving ? "Saving..." : "Save Profile Changes"}</span>
        </button>
      </div>
    </form>
  );
}
