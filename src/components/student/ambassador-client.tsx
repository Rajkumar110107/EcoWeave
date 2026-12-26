"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";

export function AmbassadorApplyClient({
  defaults,
}: {
  defaults: { college: string; department: string; academicYear: string };
}) {
  const router = useRouter();
  const [college, setCollege] = useState(defaults.college);
  const [department, setDepartment] = useState(defaults.department);
  const [academicYear, setAcademicYear] = useState(defaults.academicYear);
  const [motivation, setMotivation] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/student/ambassador/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ college, department, academicYear, motivation }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMsg(res.ok ? body.message ?? "Applied." : body.error ?? "Failed.");
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-4 rounded-2xl border border-border bg-surface p-7"
    >
      <h2 className="font-serif text-[1.6rem] font-semibold text-espresso">
        Apply for Student Ambassador
      </h2>
      {msg && (
        <div className="flex items-center gap-2 rounded-lg border border-primary/25 bg-soft-beige px-3.5 py-2.5 text-xs text-espresso">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          <span>{msg}</span>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
            College
          </label>
          <input required value={college} onChange={(e) => setCollege(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
            Department
          </label>
          <input required value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
          Academic Year
        </label>
        <input required value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} placeholder="e.g., 2nd Year" className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
          Motivation for Joining
        </label>
        <textarea required rows={4} value={motivation} onChange={(e) => setMotivation(e.target.value)} placeholder="Describe how you plan to build peer learning communities on campus..." className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70"
      >
        {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        <span>Submit Application</span>
      </button>
    </form>
  );
}
