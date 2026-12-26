"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

type EvalTarget = {
  assignmentId: string;
  studentName: string;
  internshipTitle: string;
  existing: {
    technicalScore: number;
    communicationScore: number;
    reliabilityScore: number;
    teamworkScore: number | null;
    problemSolvingScore: number | null;
    initiativeScore: number | null;
    strengths: string;
    improvementAreas: string;
    overallSummary: string;
    recommendedForCompletion: boolean;
  } | null;
};

export function MentorEvaluationsClient({ targets }: { targets: EvalTarget[] }) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(targets[0]?.assignmentId ?? "");
  const active = targets.find((t) => t.assignmentId === selectedId) ?? targets[0];

  const [technicalScore, setTechnical] = useState(active?.existing?.technicalScore ?? 7);
  const [communicationScore, setComm] = useState(active?.existing?.communicationScore ?? 7);
  const [reliabilityScore, setRel] = useState(active?.existing?.reliabilityScore ?? 7);
  const [teamworkScore, setTeamwork] = useState(active?.existing?.teamworkScore ?? 7);
  const [problemSolvingScore, setProblem] = useState(active?.existing?.problemSolvingScore ?? 7);
  const [initiativeScore, setInitiative] = useState(active?.existing?.initiativeScore ?? 7);
  const [strengths, setStrengths] = useState(active?.existing?.strengths ?? "");
  const [improvementAreas, setImprove] = useState(active?.existing?.improvementAreas ?? "");
  const [overallSummary, setSummary] = useState(active?.existing?.overallSummary ?? "");
  const [recommended, setRecommended] = useState(active?.existing?.recommendedForCompletion ?? true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    const next = targets.find((t) => t.assignmentId === id);
    setTechnical(next?.existing?.technicalScore ?? 7);
    setComm(next?.existing?.communicationScore ?? 7);
    setRel(next?.existing?.reliabilityScore ?? 7);
    setTeamwork(next?.existing?.teamworkScore ?? 7);
    setProblem(next?.existing?.problemSolvingScore ?? 7);
    setInitiative(next?.existing?.initiativeScore ?? 7);
    setStrengths(next?.existing?.strengths ?? "");
    setImprove(next?.existing?.improvementAreas ?? "");
    setSummary(next?.existing?.overallSummary ?? "");
    setRecommended(next?.existing?.recommendedForCompletion ?? true);
    setFeedback(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await fetch("/api/mentor/evaluations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assignmentId: selectedId,
        technicalScore: Number(technicalScore),
        communicationScore: Number(communicationScore),
        reliabilityScore: Number(reliabilityScore),
        teamworkScore: Number(teamworkScore),
        problemSolvingScore: Number(problemSolvingScore),
        initiativeScore: Number(initiativeScore),
        strengths,
        improvementAreas,
        overallSummary,
        recommendedForCompletion: recommended,
      }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setFeedback(
      res.ok
        ? { type: "success", text: body.message ?? "Evaluation saved." }
        : { type: "error", text: body.error ?? "Failed." }
    );
    if (res.ok) router.refresh();
    setBusy(false);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-2 lg:col-span-4">
        {targets.map((t) => (
          <button
            key={t.assignmentId}
            type="button"
            onClick={() => handleSelect(t.assignmentId)}
            className={`w-full rounded-xl border p-4 text-left transition-colors ${
              t.assignmentId === selectedId
                ? "border-primary bg-soft-beige/80"
                : "border-border bg-surface hover:border-secondary/60"
            }`}
          >
            <p className="font-semibold text-espresso">{t.studentName}</p>
            <p className="text-xs text-secondary">{t.internshipTitle}</p>
            <p className="mt-1 text-[0.7rem] font-medium text-primary">
              {t.existing ? "Evaluation Submitted" : "Pending Evaluation"}
            </p>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-border bg-surface p-6 lg:col-span-8">
        <div>
          <h2 className="font-serif text-[1.6rem] font-semibold text-espresso">
            Evaluate {active?.studentName}
          </h2>
          <p className="text-xs text-secondary">{active?.internshipTitle}</p>
        </div>

        {feedback && (
          <div
            className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
              feedback.type === "error"
                ? "border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]"
                : "border-primary/25 bg-soft-beige text-espresso"
            }`}
          >
            {feedback.type === "error" ? <AlertCircle className="h-4 w-4 shrink-0" /> : <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: "Technical Skills", val: technicalScore, set: setTechnical },
            { label: "Communication", val: communicationScore, set: setComm },
            { label: "Reliability", val: reliabilityScore, set: setRel },
            { label: "Teamwork", val: teamworkScore, set: setTeamwork },
            { label: "Problem Solving", val: problemSolvingScore, set: setProblem },
            { label: "Initiative", val: initiativeScore, set: setInitiative },
          ].map((c) => (
            <label key={c.label} className="block rounded-xl border border-border bg-background p-3.5 text-xs font-semibold text-secondary">
              {c.label} (1–10)
              <input
                type="number"
                min={1}
                max={10}
                value={c.val}
                onChange={(e) => c.set(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-espresso"
              />
            </label>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Strengths</label>
            <textarea rows={3} value={strengths} onChange={(e) => setStrengths(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Areas for Improvement</label>
            <textarea rows={3} value={improvementAreas} onChange={(e) => setImprove(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Overall Evaluation Summary</label>
          <textarea required rows={4} value={overallSummary} onChange={(e) => setSummary(e.target.value)} placeholder="Summarize performance, deliverables, and readiness for completion..." className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-espresso">
          <input type="checkbox" checked={recommended} onChange={(e) => setRecommended(e.target.checked)} className="h-4 w-4 accent-[#5E442F]" />
          <span>Recommend student for internship completion &amp; administrator certificate review</span>
        </label>

        <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-surface hover:bg-espresso disabled:opacity-70">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>Submit Evaluation</span>
        </button>
      </form>
    </div>
  );
}
