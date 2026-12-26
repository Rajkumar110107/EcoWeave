"use client";

import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Search,
  Upload,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";

export type InternshipCatalogItem = {
  id: string;
  title: string;
  domain: string;
  summary: string;
  description: string;
  eligibility: string;
  durationLabel: string;
  formatLabel: string;
  mode?: string;
  isPaid?: boolean;
  stipendAmountCents?: number | null;
  stipendCurrency?: string;
  openings?: number;
  applicationQuestions?: string[];
  requiredDocuments?: string | null;
  appliedStatus: string | null;
};

export function InternshipsBrowser({
  internships,
}: {
  internships: InternshipCatalogItem[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [domainFilter, setDomainFilter] = useState("All");
  const [activeInternship, setActiveInternship] =
    useState<InternshipCatalogItem | null>(null);
  const [coverNote, setCoverNote] = useState("");
  const [questionAnswers, setQuestionAnswers] = useState<Record<string, string>>({});
  const [resumeFileId, setResumeFileId] = useState("");
  const [resumeName, setResumeName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const domains = useMemo(
    () => ["All", ...Array.from(new Set(internships.map((i) => i.domain)))],
    [internships]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return internships.filter((item) => {
      const matchesDomain =
        domainFilter === "All" || item.domain === domainFilter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q);
      return matchesDomain && matchesQuery;
    });
  }, [internships, query, domainFilter]);

  const handleFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("purpose", "resume");

    try {
      const response = await fetch("/api/student/upload", {
        method: "POST",
        body: formData,
      });
      const body = (await response.json()) as {
        file?: { id: string; originalName: string };
        error?: string;
      };
      if (!response.ok || !body.file) {
        setFeedback({ type: "error", text: body.error ?? "Upload failed." });
      } else {
        setResumeFileId(body.file.id);
        setResumeName(body.file.originalName);
      }
    } catch {
      setFeedback({ type: "error", text: "Network error during document upload." });
    } finally {
      setUploading(false);
    }
  };

  const handleApply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeInternship) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/student/internships/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          internshipId: activeInternship.id,
          coverNote,
          answers:
            Object.keys(questionAnswers).length > 0 ? questionAnswers : undefined,
          resumeFileId,
        }),
      });
      const body = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) {
        setFeedback({ type: "error", text: body.error ?? "Application failed." });
      } else {
        setFeedback({
          type: "success",
          text: body.message ?? "Application submitted.",
        });
        setActiveInternship(null);
        setCoverNote("");
        setQuestionAnswers({});
        setResumeFileId("");
        setResumeName("");
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error while applying." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {feedback && !activeInternship && (
        <div
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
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

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-secondary" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by internship title or domain..."
            className="w-full rounded-lg border border-border bg-background py-2.5 pr-4 pl-10 text-sm text-espresso placeholder:text-secondary/55 focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <select
          value={domainFilter}
          onChange={(e) => setDomainFilter(e.target.value)}
          aria-label="Filter by domain"
          className="rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent sm:w-60"
        >
          {domains.map((domain) => (
            <option key={domain} value={domain}>
              {domain}
            </option>
          ))}
        </select>
      </div>

      {/* Cards */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6 transition-all hover:border-secondary/60 hover:shadow-[0_14px_34px_-24px_rgba(31,25,18,0.2)]"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="rounded-full border border-border bg-background px-3 py-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-secondary">
                {item.domain}
              </span>
              {item.appliedStatus && <StatusBadge status={item.appliedStatus} />}
            </div>

            <h2 className="mt-4 font-serif text-[1.45rem] font-semibold leading-snug text-espresso">
              {item.title}
            </h2>
            <p className="mt-2.5 flex-1 text-[0.88rem] leading-relaxed text-secondary">
              {item.summary}
            </p>

            <div className="mt-4 rounded-xl border border-border/80 bg-background p-3.5 text-xs text-secondary">
              <p className="font-semibold text-espresso">Eligibility</p>
              <p className="mt-1 leading-relaxed">{item.eligibility}</p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-border/80 pt-4 text-xs text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-primary" />
                {item.durationLabel}
              </span>

              {item.appliedStatus ? (
                <span className="font-semibold text-primary">Applied</span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setActiveInternship(item);
                    setFeedback(null);
                  }}
                  className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-espresso"
                >
                  Apply Now
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Application Modal */}
      {activeInternship && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={() => setActiveInternship(null)}
            className="absolute inset-0 bg-espresso/45 backdrop-blur-[2px]"
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-secondary">
                  {activeInternship.domain}
                </p>
                <h3 className="mt-1 font-serif text-[1.6rem] font-semibold leading-snug text-espresso">
                  {activeInternship.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveInternship(null)}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-secondary hover:bg-soft-beige hover:text-espresso"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {feedback?.type === "error" && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#8E3B2E]/30 bg-[#FDF1EE] px-3.5 py-2.5 text-xs text-[#6B271D]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{feedback.text}</span>
              </div>
            )}

            <form onSubmit={handleApply} className="mt-5 space-y-4">
              <div>
                <label htmlFor="app-cover" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
                  Statement of Interest / Cover Note
                </label>
                <textarea
                  id="app-cover"
                  required
                  rows={4}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Share why you are interested in this domain and relevant coursework or projects..."
                  className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              {activeInternship.applicationQuestions &&
                activeInternship.applicationQuestions.length > 0 && (
                  <div className="space-y-3">
                    {activeInternship.applicationQuestions.map((question) => (
                      <div key={question}>
                        <label className="mb-1 block text-xs font-semibold text-espresso">
                          {question}
                        </label>
                        <input
                          required
                          value={questionAnswers[question] ?? ""}
                          onChange={(e) =>
                            setQuestionAnswers((prev) => ({
                              ...prev,
                              [question]: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent"
                        />
                      </div>
                    ))}
                  </div>
                )}

              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
                  Resume / Supporting Document (PDF or DOCX, optional)
                </p>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-xs font-medium text-espresso hover:border-primary hover:bg-soft-beige">
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5 text-primary" />
                  )}
                  <span>
                    {uploading
                      ? "Uploading..."
                      : resumeName || "Attach Document"}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2.5 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setActiveInternship(null)}
                  className="rounded-lg border border-border bg-background px-4 py-2.5 text-xs font-semibold text-espresso hover:bg-soft-beige"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Submit Application</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
