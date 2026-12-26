"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, ClipboardCheck, Loader2 } from "lucide-react";

type SafeQuestion = {
  id: string;
  type: "MCQ" | "TRUE_FALSE" | "SHORT_ANSWER";
  prompt: string;
  options: string[];
};

type AssessmentDTO = {
  id: string;
  courseTitle: string;
  title: string;
  description: string;
  passingScore: number;
  attemptLimit: number | null;
  attemptsUsed: number;
  dueDate: string | null;
  questions: SafeQuestion[];
  latestAttempt: {
    scorePercent: number;
    finalScorePercent: number | null;
    needsManualGrading: boolean;
    passed: boolean;
    instructorFeedback: string | null;
  } | null;
};

export function AssessmentsClient({ assessments }: { assessments: AssessmentDTO[] }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, Record<string, number | boolean | string>>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const setAnswer = (quizId: string, qId: string, value: number | boolean | string) => {
    setAnswers((prev) => ({
      ...prev,
      [quizId]: { ...(prev[quizId] ?? {}), [qId]: value },
    }));
  };

  const submit = async (e: FormEvent, assessmentId: string) => {
    e.preventDefault();
    setBusyId(assessmentId);
    setMsg(null);
    const res = await fetch("/api/student/courses/assessments/attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assessmentId,
        answers: answers[assessmentId] ?? {},
      }),
    });
    const body = (await res.json()) as {
      attempt?: { scorePercent: number; passed: boolean; needsManualGrading: boolean };
      error?: string;
    };
    if (!res.ok) {
      setMsg({ type: "error", text: body.error ?? "Submission failed." });
    } else if (body.attempt) {
      setMsg({
        type: "success",
        text: body.attempt.needsManualGrading
          ? "Submitted! Objective items graded; short-answer questions await instructor review."
          : `Graded: ${body.attempt.scorePercent}% (${body.attempt.passed ? "Passed" : "Needs Review"}).`,
      });
      router.refresh();
    }
    setBusyId(null);
  };

  return (
    <div className="space-y-6">
      {msg && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            msg.type === "error"
              ? "border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]"
              : "border-primary/25 bg-soft-beige text-espresso"
          }`}
        >
          {msg.type === "error" ? <AlertCircle className="h-4 w-4 shrink-0" /> : <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />}
          <span>{msg.text}</span>
        </div>
      )}

      {assessments.map((quiz) => {
        const limitReached =
          quiz.attemptLimit !== null && quiz.attemptsUsed >= quiz.attemptLimit;

        return (
          <form
            key={quiz.id}
            onSubmit={(e) => submit(e, quiz.id)}
            className="rounded-2xl border border-border bg-surface p-6 sm:p-7"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                  {quiz.courseTitle}
                </p>
                <h2 className="mt-1 font-serif text-[1.55rem] font-semibold text-espresso">
                  {quiz.title}
                </h2>
                <p className="mt-1 text-xs text-secondary">
                  {quiz.description} &middot; Passing: {quiz.passingScore}%
                  {quiz.attemptLimit !== null && ` · Attempts: ${quiz.attemptsUsed}/${quiz.attemptLimit}`}
                </p>
              </div>
              {quiz.latestAttempt && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-champagne/70 px-3 py-1 text-xs font-semibold text-espresso">
                  <ClipboardCheck className="h-3.5 w-3.5 text-primary" />
                  {quiz.latestAttempt.needsManualGrading
                    ? "Pending Instructor Grade"
                    : `${quiz.latestAttempt.finalScorePercent ?? quiz.latestAttempt.scorePercent}% · ${
                        quiz.latestAttempt.passed ? "Passed" : "Retry"
                      }`}
                </span>
              )}
            </div>

            {quiz.latestAttempt?.instructorFeedback && (
              <p className="mt-4 rounded-lg border border-primary/20 bg-navbar p-3 text-xs text-espresso">
                <strong className="text-primary">Instructor Feedback:</strong>{" "}
                {quiz.latestAttempt.instructorFeedback}
              </p>
            )}

            <div className="mt-5 space-y-5">
              {quiz.questions.map((q, idx) => (
                <div key={q.id} className="space-y-2">
                  <p className="text-sm font-medium text-espresso">
                    {idx + 1}. {q.prompt}
                  </p>
                  {q.type === "MCQ" && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => (
                        <label
                          key={opt}
                          className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3.5 py-2 text-xs text-espresso"
                        >
                          <input
                            type="radio"
                            name={`${quiz.id}-${q.id}`}
                            checked={answers[quiz.id]?.[q.id] === optIdx}
                            onChange={() => setAnswer(quiz.id, q.id, optIdx)}
                            className="accent-[#5E442F]"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  )}
                  {q.type === "TRUE_FALSE" && (
                    <div className="flex gap-3">
                      {[true, false].map((val) => (
                        <label
                          key={String(val)}
                          className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-xs text-espresso"
                        >
                          <input
                            type="radio"
                            name={`${quiz.id}-${q.id}`}
                            checked={answers[quiz.id]?.[q.id] === val}
                            onChange={() => setAnswer(quiz.id, q.id, val)}
                            className="accent-[#5E442F]"
                          />
                          <span>{val ? "True" : "False"}</span>
                        </label>
                      ))}
                    </div>
                  )}
                  {q.type === "SHORT_ANSWER" && (
                    <textarea
                      rows={3}
                      value={String(answers[quiz.id]?.[q.id] ?? "")}
                      onChange={(e) => setAnswer(quiz.id, q.id, e.target.value)}
                      placeholder="Write your short answer response..."
                      className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-espresso"
                    />
                  )}
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={limitReached || busyId === quiz.id}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-50"
            >
              {busyId === quiz.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{limitReached ? "Attempt Limit Reached" : "Submit Assessment"}</span>
            </button>
          </form>
        );
      })}
    </div>
  );
}
