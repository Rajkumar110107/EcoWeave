"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Camera, CheckCircle2, Loader2, Save } from "lucide-react";

type MentorProfileInitial = {
  name: string;
  email: string;
  emailVerified: boolean;
  avatarUrl: string;
  mobileNumber: string;
  bio: string;
  qualification: string;
  education: string;
  institution: string;
  experienceSummary: string;
  areasOfExpertise: string;
  skills: string;
  researchExperience: string;
  linkedinUrl: string;
  website: string;
};

export function MentorProfileEditor({ initial }: { initial: MentorProfileInitial }) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const handleAvatar = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatus(null);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("purpose", "avatar");
    try {
      const res = await fetch("/api/mentor/upload", { method: "POST", body: fd });
      const body = (await res.json()) as { url?: string; error?: string };
      if (res.ok && body.url) {
        setValues((prev) => ({ ...prev, avatarUrl: body.url! }));
        setStatus({ type: "success", text: "Profile picture updated." });
        router.refresh();
      } else {
        setStatus({ type: "error", text: body.error ?? "Upload failed." });
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    const res = await fetch("/api/mentor/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setStatus(
      res.ok
        ? { type: "success", text: body.message ?? "Saved." }
        : { type: "error", text: body.error ?? "Failed." }
    );
    if (res.ok) router.refresh();
    setSaving(false);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {status && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            status.type === "error"
              ? "border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]"
              : "border-primary/25 bg-soft-beige text-espresso"
          }`}
        >
          {status.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center gap-5 border-b border-border pb-6">
          {values.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={values.avatarUrl} alt={values.name} className="h-20 w-20 rounded-2xl border border-border object-cover" />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-border bg-soft-beige font-serif text-2xl font-semibold text-primary">
              {(values.name[0] ?? "M").toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-sm font-semibold text-espresso">
              Verification Status:{" "}
              <span className="text-primary">
                {values.emailVerified ? "Verified" : "Pending Email Verification"}
              </span>
            </p>
            <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-espresso hover:bg-soft-beige">
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5 text-primary" />}
              <span>{uploading ? "Uploading..." : "Upload Picture"}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatar} className="sr-only" />
            </label>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Full Name</label>
            <input required value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Email</label>
            <input disabled value={values.email} className="w-full rounded-lg border border-border bg-navbar px-3.5 py-2.5 text-sm text-secondary" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Mobile Number</label>
            <input value={values.mobileNumber} onChange={(e) => setValues({ ...values, mobileNumber: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Institution / Organization</label>
            <input value={values.institution} onChange={(e) => setValues({ ...values, institution: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">LinkedIn URL</label>
            <input type="url" value={values.linkedinUrl} onChange={(e) => setValues({ ...values, linkedinUrl: e.target.value })} placeholder="https://linkedin.com/in/..." className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Portfolio / Website</label>
            <input type="url" value={values.website} onChange={(e) => setValues({ ...values, website: e.target.value })} placeholder="https://..." className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Professional Biography</label>
            <textarea rows={3} value={values.bio} onChange={(e) => setValues({ ...values, bio: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Highest Qualification</label>
            <input value={values.qualification} onChange={(e) => setValues({ ...values, qualification: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Areas of Expertise</label>
            <input value={values.areasOfExpertise} onChange={(e) => setValues({ ...values, areasOfExpertise: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Education History</label>
            <textarea rows={2} value={values.education} onChange={(e) => setValues({ ...values, education: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Work Experience</label>
            <textarea rows={3} value={values.experienceSummary} onChange={(e) => setValues({ ...values, experienceSummary: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Technical &amp; Professional Skills</label>
            <input value={values.skills} onChange={(e) => setValues({ ...values, skills: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Research Experience</label>
            <textarea rows={3} value={values.researchExperience} onChange={(e) => setValues({ ...values, researchExperience: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-surface hover:bg-espresso disabled:opacity-70">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>{saving ? "Saving..." : "Save Profile"}</span>
        </button>
      </div>
    </form>
  );
}
