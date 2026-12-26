"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock,
  Loader2,
  Upload,
} from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatCurrency, formatDate } from "@/lib/student-helpers";

export type StudentInternshipWorkspaceDTO = {
  applicationId: string;
  internshipTitle: string;
  domain: string;
  description: string;
  durationLabel: string;
  mode: string;
  location: string | null;
  isPaid: boolean;
  stipendAmountCents: number | null;
  stipendCurrency: string;
  requiredDocuments: string | null;
  selectedAt: string;
  mentor: {
    name: string;
    email: string;
    qualification: string | null;
    institution: string | null;
  } | null;
  completionStatus: string;
  certificateRef: string | null;
  progressPercent: number;
  milestones: Array<{
    id: string;
    title: string;
    dueDate: string | null;
    status: string;
  }>;
  tasks: Array<{
    id: string;
    title: string;
    description: string;
    dueDate: string | null;
    status: string;
    submissions: Array<{
      id: string;
      version: number;
      notes: string | null;
      deliverableUrl: string | null;
      fileId: string | null;
      status: string;
      submittedAt: string;
      feedback: Array<{
        id: string;
        content: string;
        performanceNote: string | null;
        attendanceStatus: string | null;
        createdAt: string;
      }>;
    }>;
  }>;
};

export function MyInternshipWorkspace({
  placements,
}: {
  placements: StudentInternshipWorkspaceDTO[];
}) {
  const router = useRouter();
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [deliverableUrl, setDeliverableUrl] = useState("");
  const [fileId, setFileId] = useState("");
  const [fileName, setFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("purpose", "deliverable");
    try {
      const res = await fetch("/api/student/upload", { method: "POST", body: fd });
      const body = (await res.json()) as {
        file?: { id: string; originalName: string };
        error?: string;
      };
      if (res.ok && body.file) {
        setFileId(body.file.id);
        setFileName(body.file.originalName);
      } else {
        setFeedback({ type: "error", text: body.error ?? "Upload failed." });
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitTask = async (e: FormEvent, taskId: string) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    const res = await fetch("/api/student/ims/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, notes, deliverableUrl, fileId }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setFeedback(
      res.ok
        ? { type: "success", text: body.message ?? "Submitted." }
        : { type: "error", text: body.error ?? "Failed." }
    );
    if (res.ok) {
      setActiveTaskId(null);
      setNotes("");
      setDeliverableUrl("");
      setFileId("");
      setFileName("");
      router.refresh();
    }
    setSubmitting(false);
  };

  return (
    <div className="space-y-8">
      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]"
              : "border-primary/25 bg-soft-beige text-espresso"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {placements.map((item) => (
        <article
          key={item.applicationId}
          className="space-y-6 rounded-2xl border border-border bg-surface p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                {item.domain}
              </p>
              <h2 className="mt-1 font-serif text-[1.95rem] font-semibold text-espresso">
                {item.internshipTitle}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-secondary">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-primary" />
                  {item.durationLabel}
                </span>
                <span>{item.mode}{item.location ? ` · ${item.location}` : ""}</span>
                <span>
                  {item.isPaid && item.stipendAmountCents
                    ? formatCurrency(item.stipendAmountCents, item.stipendCurrency)
                    : "Unpaid"}
                </span>
              </div>
            </div>
            <StatusBadge status={item.completionStatus} />
          </div>

          <p className="text-sm leading-relaxed text-secondary">
            {item.description}
          </p>

          {/* Progress & Certificate */}
          <div className="rounded-xl border border-border bg-background p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-espresso">Completion Progress</span>
              <span className="font-semibold text-primary">{item.progressPercent}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-soft-beige">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${item.progressPercent}%` }}
              />
            </div>
            {item.certificateRef && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-espresso">
                  <Award className="h-4 w-4 text-primary" />
                  Certificate Issued: {item.certificateRef}
                </span>
                <Link href="/student/certificates" className="font-semibold text-primary hover:underline">
                  View Certificate &rarr;
                </Link>
              </div>
            )}
          </div>

          {/* Assigned Mentor */}
          <div className="rounded-xl border border-border bg-navbar p-5">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-secondary">
              Assigned Mentor
            </p>
            {item.mentor ? (
              <div className="mt-2">
                <p className="font-serif text-[1.35rem] font-semibold text-espresso">
                  {item.mentor.name}
                </p>
                <p className="text-xs text-secondary">{item.mentor.email}</p>
                {(item.mentor.qualification || item.mentor.institution) && (
                  <p className="mt-1 text-xs text-espresso/85">
                    {item.mentor.qualification ?? ""} {item.mentor.institution ? `· ${item.mentor.institution}` : ""}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-2 text-sm text-secondary">
                A mentor will be assigned by an administrator shortly.
              </p>
            )}
          </div>

          {/* Milestones */}
          {item.milestones.length > 0 && (
            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                Milestones
              </h3>
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {item.milestones.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-4 py-3 text-xs">
                    <div>
                      <p className="font-semibold text-espresso">{m.title}</p>
                      <p className="text-secondary">Due: {formatDate(m.dueDate)}</p>
                    </div>
                    <StatusBadge status={m.status} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Tasks & Submissions */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
              Tasks &amp; Deliverables
            </h3>
            {item.tasks.length === 0 ? (
              <p className="text-sm text-secondary">No tasks assigned yet.</p>
            ) : (
              <div className="space-y-4">
                {item.tasks.map((task) => (
                  <div key={task.id} className="rounded-xl border border-border bg-background p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h4 className="font-semibold text-espresso">{task.title}</h4>
                        <p className="text-xs text-secondary">Due: {formatDate(task.dueDate)}</p>
                      </div>
                      <StatusBadge status={task.status} />
                    </div>
                    <p className="mt-2 text-sm text-secondary">{task.description}</p>

                    {task.submissions.map((sub) => (
                      <div key={sub.id} className="mt-3 rounded-lg border border-border bg-surface p-3.5 text-xs">
                        <div className="flex justify-between gap-2">
                          <span className="font-semibold text-espresso">Submission v{sub.version}</span>
                          <StatusBadge status={sub.status} />
                        </div>
                        {sub.notes && <p className="mt-1.5 text-secondary">{sub.notes}</p>}
                        {sub.feedback.map((fb) => (
                          <div key={fb.id} className="mt-2 rounded-md border border-primary/20 bg-soft-beige/60 p-2.5 text-espresso">
                            <span className="font-semibold text-primary">Mentor Feedback:</span> {fb.content}
                            {fb.attendanceStatus && (
                              <span className="ml-2 rounded bg-surface px-1.5 py-0.5 text-[0.65rem] font-semibold">
                                Attendance: {fb.attendanceStatus}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    ))}

                    {activeTaskId === task.id ? (
                      <form onSubmit={(e) => handleSubmitTask(e, task.id)} className="mt-4 space-y-3 border-t border-border pt-4">
                        <textarea required rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Describe your deliverable or revisions..." className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-espresso" />
                        <input type="url" value={deliverableUrl} onChange={(e) => setDeliverableUrl(e.target.value)} placeholder="External link (optional)" className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-espresso" />
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-espresso">
                          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5 text-primary" />}
                          <span>{uploading ? "Uploading..." : fileName || "Attach File"}</span>
                          <input type="file" accept=".pdf,.docx,.txt,.png,.jpg,.jpeg" onChange={handleUpload} className="sr-only" />
                        </label>
                        <div className="flex gap-2">
                          <button type="submit" disabled={submitting} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso">
                            Submit Work
                          </button>
                          <button type="button" onClick={() => setActiveTaskId(null)} className="rounded-lg border border-border bg-surface px-4 py-2 text-xs text-espresso">
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveTaskId(task.id)}
                        className="mt-4 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-surface hover:bg-espresso"
                      >
                        {task.submissions.length > 0 ? "Resubmit Revised Work" : "Submit Deliverable"}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3 border-t border-border pt-4">
            <Link href="/student/documents" className="rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-espresso hover:bg-soft-beige">
              Internship Documents
            </Link>
            <Link href="/student/certificates" className="rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-espresso hover:bg-soft-beige">
              Certificates
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
