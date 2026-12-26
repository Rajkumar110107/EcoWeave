"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";

type MentorDTO = {
  id: string;
  name: string;
  email: string;
  qualification: string;
  institution: string;
  areasOfExpertise: string;
  researchExperience: string;
  availabilityStatus: string;
  approvalStatus: string;
  isVerifiedAccount: boolean;
  assignedStudents: number;
  linkedInternships: number;
  evaluationsCount: number;
};

export function AdminMentorsClient({ mentors }: { mentors: MentorDTO[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const decide = async (
    id: string,
    approvalStatus: "APPROVED" | "REJECTED",
    isVerifiedAccount: boolean
  ) => {
    setBusyId(id);
    setMsg(null);
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approvalStatus, isVerifiedAccount }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setMsg(res.ok ? body.message ?? "Updated." : body.error ?? "Failed.");
    if (res.ok) router.refresh();
    setBusyId(null);
  };

  return (
    <div className="space-y-5">
      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-soft-beige px-4 py-3 text-sm text-espresso">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          <span>{msg}</span>
        </div>
      )}

      {mentors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
          No mentor accounts registered yet.
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {mentors.map((m) => (
            <article key={m.id} className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-4">
                <div>
                  <h2 className="font-serif text-[1.5rem] font-semibold text-espresso">{m.name}</h2>
                  <p className="text-xs text-secondary">{m.email}</p>
                  <p className="mt-1 text-xs text-primary">{m.qualification || "Qualification pending"} {m.institution ? `· ${m.institution}` : ""}</p>
                </div>
                <StatusBadge status={m.approvalStatus} />
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-secondary">
                <p><strong className="text-espresso">Expertise:</strong> {m.areasOfExpertise || "—"}</p>
                <p><strong className="text-espresso">Availability:</strong> {m.availabilityStatus || "Standard"}</p>
                {m.researchExperience && <p className="pt-1 leading-relaxed">{m.researchExperience}</p>}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-border bg-background p-3 text-center text-xs">
                <div><p className="font-serif text-lg font-semibold text-espresso">{m.linkedInternships}</p><p className="text-secondary">Internships</p></div>
                <div><p className="font-serif text-lg font-semibold text-espresso">{m.assignedStudents}</p><p className="text-secondary">Students</p></div>
                <div><p className="font-serif text-lg font-semibold text-espresso">{m.evaluationsCount}</p><p className="text-secondary">Evaluations</p></div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  disabled={busyId === m.id}
                  onClick={() => decide(m.id, "APPROVED", true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-surface hover:bg-espresso"
                >
                  {busyId === m.id && <Loader2 className="h-3 w-3 animate-spin" />}
                  <span>Verify &amp; Approve</span>
                </button>
                <button
                  type="button"
                  disabled={busyId === m.id}
                  onClick={() => decide(m.id, "REJECTED", false)}
                  className="rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-medium text-[#7D2E22] hover:bg-[#FDF1EE]"
                >
                  Reject
                </button>
                <Link
                  href="/admin/mentor-assignments"
                  className="ml-auto rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-semibold text-espresso hover:bg-soft-beige"
                >
                  Assign Students &rarr;
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
