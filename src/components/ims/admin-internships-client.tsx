"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Archive,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatCurrency, formatDate } from "@/lib/student-helpers";

export type AdminInternshipDTO = {
  id: string;
  title: string;
  domain: string;
  summary: string;
  description: string;
  eligibility: string;
  requiredSkills: string;
  durationLabel: string;
  mode: string;
  location: string;
  openings: number;
  isPaid: boolean;
  stipendAmountCents: number | null;
  stipendCurrency: string;
  deadline: string;
  applicationQuestions: string[];
  requiredDocuments: string;
  status: string;
  createdAt: string;
  applicationsCount: number;
  assignmentsCount: number;
  mentorIds: string[];
  mentorNames: string[];
};

export type MentorOption = {
  id: string;
  name: string;
  email: string;
};

type FormDraft = {
  id: string | null;
  title: string;
  domain: string;
  summary: string;
  description: string;
  eligibility: string;
  requiredSkills: string;
  durationLabel: string;
  mode: "Remote" | "Hybrid" | "On-site";
  location: string;
  openings: number;
  isPaid: boolean;
  stipendAmount: string;
  deadline: string;
  questionsText: string;
  requiredDocuments: string;
  status: "DRAFT" | "PUBLISHED" | "UNPUBLISHED" | "ARCHIVED";
  mentorIds: string[];
};

const EMPTY_DRAFT: FormDraft = {
  id: null,
  title: "",
  domain: "Artificial Intelligence",
  summary: "",
  description: "",
  eligibility: "",
  requiredSkills: "",
  durationLabel: "6–8 Weeks",
  mode: "Remote",
  location: "",
  openings: 5,
  isPaid: false,
  stipendAmount: "",
  deadline: "",
  questionsText: "",
  requiredDocuments: "Resume / CV (PDF)",
  status: "DRAFT",
  mentorIds: [],
};

export function AdminInternshipsClient({
  internships,
  mentors,
}: {
  internships: AdminInternshipDTO[];
  mentors: MentorOption[];
}) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [domainFilter, setDomainFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<FormDraft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const domains = useMemo(
    () => ["ALL", ...Array.from(new Set(internships.map((i) => i.domain)))],
    [internships]
  );

  const filtered = useMemo(() => {
    return internships.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (domainFilter !== "ALL" && item.domain !== domainFilter) return false;
      if (dateFilter && item.createdAt.slice(0, 10) < dateFilter) return false;
      return true;
    });
  }, [internships, statusFilter, domainFilter, dateFilter]);

  const openCreate = () => {
    setDraft(EMPTY_DRAFT);
    setFeedback(null);
    setModalOpen(true);
  };

  const openEdit = (item: AdminInternshipDTO) => {
    setDraft({
      id: item.id,
      title: item.title,
      domain: item.domain,
      summary: item.summary,
      description: item.description,
      eligibility: item.eligibility,
      requiredSkills: item.requiredSkills,
      durationLabel: item.durationLabel,
      mode: (item.mode as "Remote" | "Hybrid" | "On-site") || "Remote",
      location: item.location,
      openings: item.openings,
      isPaid: item.isPaid,
      stipendAmount: item.stipendAmountCents
        ? String(item.stipendAmountCents / 100)
        : "",
      deadline: item.deadline ? item.deadline.slice(0, 10) : "",
      questionsText: item.applicationQuestions.join("\n"),
      requiredDocuments: item.requiredDocuments,
      status: item.status as FormDraft["status"],
      mentorIds: item.mentorIds,
    });
    setFeedback(null);
    setModalOpen(true);
  };

  const toggleMentor = (mentorId: string) => {
    setDraft((prev) => ({
      ...prev,
      mentorIds: prev.mentorIds.includes(mentorId)
        ? prev.mentorIds.filter((id) => id !== mentorId)
        : [...prev.mentorIds, mentorId],
    }));
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      title: draft.title,
      domain: draft.domain,
      summary: draft.summary,
      description: draft.description,
      eligibility: draft.eligibility,
      requiredSkills: draft.requiredSkills,
      durationLabel: draft.durationLabel,
      mode: draft.mode,
      location: draft.location,
      openings: Number(draft.openings),
      isPaid: draft.isPaid,
      stipendAmount: draft.isPaid ? Number(draft.stipendAmount) : undefined,
      stipendCurrency: "INR",
      deadline: draft.deadline,
      applicationQuestions: draft.questionsText
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length >= 3),
      requiredDocuments: draft.requiredDocuments,
      status: draft.status,
      mentorIds: draft.mentorIds,
    };

    try {
      const url = draft.id
        ? `/api/admin/internships/${draft.id}`
        : "/api/admin/internships";
      const res = await fetch(url, {
        method: draft.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await res.json()) as {
        internship?: { id: string };
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setFeedback({ type: "error", text: body.error ?? "Save failed." });
        return;
      }

      if (draft.id) {
        await fetch(`/api/admin/internships/${draft.id}/mentors`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mentorIds: draft.mentorIds }),
        });
      }

      setFeedback({ type: "success", text: body.message ?? "Saved." });
      setModalOpen(false);
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  const quickStatus = async (id: string, status: string) => {
    setFeedback(null);
    const res = await fetch(`/api/admin/internships/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setFeedback(
      res.ok
        ? { type: "success", text: body.message ?? "Updated." }
        : { type: "error", text: body.error ?? "Failed." }
    );
    if (res.ok) router.refresh();
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}" permanently? This also removes linked applications.`)) {
      return;
    }
    const res = await fetch(`/api/admin/internships/${id}`, { method: "DELETE" });
    const body = (await res.json()) as { message?: string; error?: string };
    setFeedback(
      res.ok
        ? { type: "success", text: body.message ?? "Deleted." }
        : { type: "error", text: body.error ?? "Failed." }
    );
    if (res.ok) router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2.5">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2 text-xs text-espresso">
            <option value="ALL">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="UNPUBLISHED">Unpublished</option>
            <option value="ARCHIVED">Archived</option>
          </select>
          <select value={domainFilter} onChange={(e) => setDomainFilter(e.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2 text-xs text-espresso">
            {domains.map((d) => (
              <option key={d} value={d}>
                {d === "ALL" ? "All Domains" : d}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter created on or after date"
            className="rounded-lg border border-border bg-surface px-3 py-2 text-xs text-espresso"
          />
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-surface hover:bg-espresso"
        >
          <Plus className="h-4 w-4" />
          <span>Create Internship</span>
        </button>
      </div>

      {feedback && !modalOpen && (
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

      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                <th className="py-3 pr-4">Title &amp; Domain</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Compensation</th>
                <th className="py-3 pr-4">Positions</th>
                <th className="py-3 pr-4">Apps</th>
                <th className="py-3 pr-4">Mentors</th>
                <th className="py-3 pr-4">Deadline</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-sm text-secondary">
                    No internships match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const available = Math.max(0, item.openings - item.assignmentsCount);
                  return (
                    <tr key={item.id}>
                      <td className="py-4 pr-4">
                        <p className="font-semibold text-espresso">{item.title}</p>
                        <p className="text-xs text-secondary">
                          {item.domain} &middot; {item.mode} &middot; {item.durationLabel}
                        </p>
                      </td>
                      <td className="py-4 pr-4">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="py-4 pr-4 text-xs text-espresso">
                        {item.isPaid && item.stipendAmountCents
                          ? formatCurrency(item.stipendAmountCents, item.stipendCurrency)
                          : "Unpaid"}
                      </td>
                      <td className="py-4 pr-4 text-xs text-secondary">
                        {available} / {item.openings} open
                      </td>
                      <td className="py-4 pr-4 font-semibold text-espresso">
                        {item.applicationsCount}
                      </td>
                      <td className="py-4 pr-4 text-xs text-secondary">
                        {item.mentorNames.length > 0 ? item.mentorNames.join(", ") : "None"}
                      </td>
                      <td className="py-4 pr-4 text-xs text-secondary">
                        {formatDate(item.deadline)}
                      </td>
                      <td className="py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            title="Edit internship"
                            className="rounded-lg border border-border bg-background p-1.5 text-secondary hover:text-espresso"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          {item.status === "PUBLISHED" ? (
                            <button
                              type="button"
                              onClick={() => quickStatus(item.id, "UNPUBLISHED")}
                              className="rounded-lg border border-border bg-background px-2 py-1 text-[0.7rem] font-medium text-secondary hover:text-espresso"
                            >
                              Unpublish
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => quickStatus(item.id, "PUBLISHED")}
                              className="rounded-lg bg-primary px-2 py-1 text-[0.7rem] font-medium text-surface hover:bg-espresso"
                            >
                              Publish
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => quickStatus(item.id, "ARCHIVED")}
                            title="Archive"
                            className="rounded-lg border border-border bg-background p-1.5 text-secondary hover:text-espresso"
                          >
                            <Archive className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id, item.title)}
                            title="Delete"
                            className="rounded-lg border border-border bg-background p-1.5 text-[#7D2E22] hover:bg-[#FDF1EE]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setModalOpen(false)} className="absolute inset-0 bg-espresso/45 backdrop-blur-[2px]" />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-2xl sm:p-8">
            <div className="mb-5 flex items-center justify-between border-b border-border pb-4">
              <h2 className="font-serif text-[1.75rem] font-semibold text-espresso">
                {draft.id ? "Edit Internship" : "Create Internship"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-border">
                <X className="h-4 w-4" />
              </button>
            </div>

            {feedback?.type === "error" && (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-[#8E3B2E]/30 bg-[#FDF1EE] px-3.5 py-2.5 text-xs text-[#6B271D]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{feedback.text}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Title</label>
                  <input required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Domain</label>
                  <input required value={draft.domain} onChange={(e) => setDraft({ ...draft, domain: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Duration</label>
                  <input required value={draft.durationLabel} onChange={(e) => setDraft({ ...draft, durationLabel: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Mode</label>
                  <select value={draft.mode} onChange={(e) => setDraft({ ...draft, mode: e.target.value as FormDraft["mode"] })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso">
                    <option>Remote</option>
                    <option>Hybrid</option>
                    <option>On-site</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Location</label>
                  <input value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} placeholder="City or Remote" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Openings</label>
                  <input required type="number" min={1} value={draft.openings} onChange={(e) => setDraft({ ...draft, openings: Number(e.target.value) })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Deadline</label>
                  <input type="date" value={draft.deadline} onChange={(e) => setDraft({ ...draft, deadline: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Status</label>
                  <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as FormDraft["status"] })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso">
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="UNPUBLISHED">Unpublished</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-background p-3.5">
                <label className="flex items-center gap-2 text-sm font-medium text-espresso">
                  <input type="checkbox" checked={draft.isPaid} onChange={(e) => setDraft({ ...draft, isPaid: e.target.checked })} className="h-4 w-4 accent-[#5E442F]" />
                  <span>Paid Internship</span>
                </label>
                {draft.isPaid && (
                  <input
                    required
                    type="number"
                    min={1}
                    placeholder="Stipend (INR)"
                    value={draft.stipendAmount}
                    onChange={(e) => setDraft({ ...draft, stipendAmount: e.target.value })}
                    className="w-44 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-espresso"
                  />
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Short Summary</label>
                <input required value={draft.summary} onChange={(e) => setDraft({ ...draft, summary: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Full Description</label>
                <textarea required rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Eligibility</label>
                  <textarea required rows={2} value={draft.eligibility} onChange={(e) => setDraft({ ...draft, eligibility: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Required Skills</label>
                  <textarea rows={2} value={draft.requiredSkills} onChange={(e) => setDraft({ ...draft, requiredSkills: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Required Documents</label>
                <input value={draft.requiredDocuments} onChange={(e) => setDraft({ ...draft, requiredDocuments: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Application Questions (one per line)</label>
                <textarea rows={3} value={draft.questionsText} onChange={(e) => setDraft({ ...draft, questionsText: e.target.value })} placeholder="Share a relevant project you built." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
              </div>

              {mentors.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Assign Mentors</p>
                  <div className="flex flex-wrap gap-2">
                    {mentors.map((mentor) => {
                      const checked = draft.mentorIds.includes(mentor.id);
                      return (
                        <button
                          key={mentor.id}
                          type="button"
                          onClick={() => toggleMentor(mentor.id)}
                          className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                            checked
                              ? "border-primary bg-primary text-surface"
                              : "border-border bg-background text-secondary hover:text-espresso"
                          }`}
                        >
                          {mentor.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2.5 border-t border-border pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-espresso">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70">
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Internship</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
