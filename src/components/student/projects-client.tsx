"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Upload,
} from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

export type ProjectDTO = {
  id: string;
  title: string;
  domain: string;
  description: string;
  status: string;
  dueDate: string | null;
  mentorName: string | null;
  milestones: Array<{
    id: string;
    title: string;
    dueDate: string | null;
    status: string;
  }>;
  submissions: Array<{
    id: string;
    version: number;
    notes: string | null;
    deliverableUrl: string | null;
    fileId: string | null;
    mentorFeedback: string | null;
    submittedAt: string;
  }>;
};

export function ProjectsClient({ projects }: { projects: ProjectDTO[] }) {
  const router = useRouter();
  const [openProjectId, setOpenProjectId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [deliverableUrl, setDeliverableUrl] = useState("");
  const [fileId, setFileId] = useState("");
  const [fileName, setFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("purpose", "deliverable");
    try {
      const res = await fetch("/api/student/upload", { method: "POST", body: fd });
      const body = (await res.json()) as {
        file?: { id: string; originalName: string };
        error?: string;
      };
      if (!res.ok || !body.file) {
        setFeedback({ type: "error", text: body.error ?? "Upload failed." });
      } else {
        setFileId(body.file.id);
        setFileName(body.file.originalName);
      }
    } catch {
      setFeedback({ type: "error", text: "Upload failed due to a network error." });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event: FormEvent, projectId: string) => {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/student/projects/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, notes, deliverableUrl, fileId }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFeedback({ type: "error", text: body.error ?? "Submission failed." });
      } else {
        setFeedback({
          type: "success",
          text: body.message ?? "Deliverable submitted.",
        });
        setOpenProjectId(null);
        setNotes("");
        setDeliverableUrl("");
        setFileId("");
        setFileName("");
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error during submission." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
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

      {projects.map((project) => {
        const isOpen = openProjectId === project.id;
        return (
          <article
            key={project.id}
            className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                  {project.domain}
                </p>
                <h2 className="mt-1 font-serif text-[1.75rem] font-semibold text-espresso">
                  {project.title}
                </h2>
                <p className="mt-1 text-xs text-secondary">
                  Mentor: {project.mentorName ?? "To be assigned"} &middot; Due:{" "}
                  {formatDate(project.dueDate)}
                </p>
              </div>
              <StatusBadge status={project.status} />
            </div>

            <p className="mt-4 text-sm leading-relaxed text-secondary">
              {project.description}
            </p>

            {/* Milestones */}
            {project.milestones.length > 0 && (
              <div className="mt-6">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                  Milestones
                </h3>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {project.milestones.map((m) => (
                    <li
                      key={m.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 text-xs"
                    >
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

            {/* Submissions & Feedback */}
            {project.submissions.length > 0 && (
              <div className="mt-6">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                  Submissions &amp; Mentor Feedback
                </h3>
                <div className="mt-3 space-y-3">
                  {project.submissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="rounded-xl border border-border bg-navbar p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-espresso">
                          Version {sub.version}
                        </span>
                        <span className="text-secondary">
                          {formatDate(sub.submittedAt)}
                        </span>
                      </div>
                      {sub.notes && (
                        <p className="mt-2 text-secondary">{sub.notes}</p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-4">
                        {sub.deliverableUrl && (
                          <a
                            href={sub.deliverableUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-primary hover:underline"
                          >
                            External Deliverable Link
                          </a>
                        )}
                        {sub.fileId && (
                          <a
                            href={`/api/student/files/${sub.fileId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-primary hover:underline"
                          >
                            Download Uploaded File
                          </a>
                        )}
                      </div>
                      {sub.mentorFeedback && (
                        <div className="mt-3 rounded-lg border border-primary/20 bg-surface p-3 text-espresso">
                          <span className="font-semibold text-primary">
                            Mentor Feedback:
                          </span>{" "}
                          {sub.mentorFeedback}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Submit / Resubmit action */}
            <div className="mt-6 border-t border-border pt-5">
              {!isOpen ? (
                <button
                  type="button"
                  onClick={() => setOpenProjectId(project.id)}
                  className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso"
                >
                  {project.submissions.length > 0
                    ? "Submit Revised Deliverable"
                    : "Upload Deliverable"}
                </button>
              ) : (
                <form
                  onSubmit={(e) => handleSubmit(e, project.id)}
                  className="space-y-4 rounded-xl border border-border bg-background p-5"
                >
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
                      Submission Notes
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Summarize what you completed or revised..."
                      className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-espresso focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
                      Repository / Deliverable URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={deliverableUrl}
                      onChange={(e) => setDeliverableUrl(e.target.value)}
                      placeholder="https://github.com/..."
                      className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-espresso focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>
                  <div>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-xs font-medium text-espresso hover:border-primary">
                      {uploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5 text-primary" />
                      )}
                      <span>
                        {uploading ? "Uploading..." : fileName || "Attach File"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.docx,.txt,.png,.jpg,.jpeg"
                        onChange={handleUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  <div className="flex gap-2.5">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70"
                    >
                      {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      <span>Submit Work</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenProjectId(null)}
                      className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-espresso hover:bg-soft-beige"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
