"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  Loader2,
} from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";

export type LearningCourseDTO = {
  id: string;
  code: string;
  title: string;
  progressPercent: number;
  lessons: Array<{
    id: string;
    title: string;
    durationMinutes: number;
    content: string;
    completed: boolean;
  }>;
  resources: Array<{
    id: string;
    title: string;
    description: string | null;
    fileUrl: string;
  }>;
  assignments: Array<{
    id: string;
    title: string;
    instructions: string;
    submissionStatus: string | null;
    feedback: string | null;
  }>;
  assessments: Array<{
    id: string;
    title: string;
    description: string;
    passingScore: number;
    questions: Array<{ id: string; prompt: string; options: string[] }>;
    latestAttempt: { scorePercent: number; passed: boolean } | null;
  }>;
};

export function LearningWorkspace({ courses }: { courses: LearningCourseDTO[] }) {
  const router = useRouter();
  const [activeCourseId, setActiveCourseId] = useState(courses[0]?.id ?? "");
  const [busyLessonId, setBusyLessonId] = useState<string | null>(null);
  const [responseMap, setResponseMap] = useState<Record<string, string>>({});
  const [answersMap, setAnswersMap] = useState<Record<string, Record<string, number>>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const course = courses.find((c) => c.id === activeCourseId) ?? courses[0];
  if (!course) return null;

  const toggleLesson = async (lessonId: string, nextCompleted: boolean) => {
    setBusyLessonId(lessonId);
    setMessage(null);
    try {
      const res = await fetch("/api/student/courses/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, isCompleted: nextCompleted }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusyLessonId(null);
    }
  };

  const submitAssignment = async (e: FormEvent, assignmentId: string) => {
    e.preventDefault();
    setBusyAction(`asg-${assignmentId}`);
    setMessage(null);
    try {
      const res = await fetch("/api/student/courses/assignments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentId,
          responseText: responseMap[assignmentId] ?? "",
        }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMessage(res.ok ? body.message ?? "Submitted." : body.error ?? "Failed.");
      if (res.ok) router.refresh();
    } finally {
      setBusyAction(null);
    }
  };

  const submitAssessment = async (e: FormEvent, assessmentId: string) => {
    e.preventDefault();
    setBusyAction(`quiz-${assessmentId}`);
    setMessage(null);
    try {
      const res = await fetch("/api/student/courses/assessments/attempt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessmentId,
          answers: answersMap[assessmentId] ?? {},
        }),
      });
      const body = (await res.json()) as {
        attempt?: { scorePercent: number; passed: boolean };
        error?: string;
      };
      if (res.ok && body.attempt) {
        setMessage(
          `Assessment graded: ${body.attempt.scorePercent}% (${
            body.attempt.passed ? "Passed" : "Needs Review"
          }).`
        );
        router.refresh();
      } else {
        setMessage(body.error ?? "Could not grade assessment.");
      }
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Course Tabs */}
      <div className="flex flex-wrap gap-2">
        {courses.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setActiveCourseId(item.id);
              setMessage(null);
            }}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
              item.id === course.id
                ? "border-primary bg-primary text-surface"
                : "border-border bg-surface text-secondary hover:border-primary/50 hover:text-espresso"
            }`}
          >
            {item.code}: {item.title}
          </button>
        ))}
      </div>

      {message && (
        <div className="rounded-xl border border-primary/25 bg-soft-beige px-4 py-3 text-sm text-espresso">
          {message}
        </div>
      )}

      {/* Progress Banner */}
      <section className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs font-semibold text-primary">
              {course.code}
            </p>
            <h2 className="font-serif text-[1.8rem] font-semibold text-espresso">
              {course.title}
            </h2>
          </div>
          <span className="rounded-full border border-border bg-champagne/70 px-3.5 py-1 text-xs font-semibold text-espresso">
            {course.progressPercent}% Complete
          </span>
        </div>
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-soft-beige">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${course.progressPercent}%` }}
          />
        </div>
      </section>

      {/* Lessons */}
      <section className="rounded-2xl border border-border bg-surface p-6">
        <h3 className="mb-4 font-serif text-[1.5rem] font-semibold text-espresso">
          Authorized Lessons
        </h3>
        <div className="space-y-4">
          {course.lessons.map((lesson, idx) => (
            <article
              key={lesson.id}
              className="rounded-xl border border-border bg-background p-5"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-secondary">
                    Lesson 0{idx + 1} &middot; {lesson.durationMinutes} min
                  </p>
                  <h4 className="mt-1 font-serif text-[1.35rem] font-semibold text-espresso">
                    {lesson.title}
                  </h4>
                </div>
                <button
                  type="button"
                  disabled={busyLessonId === lesson.id}
                  onClick={() => toggleLesson(lesson.id, !lesson.completed)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                    lesson.completed
                      ? "border border-primary/30 bg-champagne/75 text-espresso"
                      : "bg-primary text-surface hover:bg-espresso"
                  }`}
                >
                  {busyLessonId === lesson.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  <span>{lesson.completed ? "Completed" : "Mark Complete"}</span>
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-secondary">
                {lesson.content}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Resources */}
      {course.resources.length > 0 && (
        <section className="rounded-2xl border border-border bg-surface p-6">
          <h3 className="mb-4 font-serif text-[1.5rem] font-semibold text-espresso">
            Permitted Resources
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {course.resources.map((res) => (
              <a
                key={res.id}
                href={res.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4 text-sm hover:border-primary/60"
              >
                <div>
                  <p className="font-semibold text-espresso">{res.title}</p>
                  {res.description && (
                    <p className="mt-0.5 text-xs text-secondary">{res.description}</p>
                  )}
                </div>
                <Download className="h-4 w-4 shrink-0 text-primary" />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Assignments */}
      {course.assignments.length > 0 && (
        <section className="rounded-2xl border border-border bg-surface p-6">
          <h3 className="mb-4 font-serif text-[1.5rem] font-semibold text-espresso">
            Course Assignments
          </h3>
          <div className="space-y-4">
            {course.assignments.map((asg) => (
              <div
                key={asg.id}
                className="rounded-xl border border-border bg-background p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-serif text-[1.35rem] font-semibold text-espresso">
                    {asg.title}
                  </h4>
                  {asg.submissionStatus && (
                    <StatusBadge status={asg.submissionStatus} />
                  )}
                </div>
                <p className="mt-2 text-sm text-secondary">{asg.instructions}</p>
                {asg.feedback && (
                  <p className="mt-3 rounded-lg border border-primary/20 bg-surface p-3 text-xs text-espresso">
                    <span className="font-semibold text-primary">Feedback:</span>{" "}
                    {asg.feedback}
                  </p>
                )}
                <form
                  onSubmit={(e) => submitAssignment(e, asg.id)}
                  className="mt-4 space-y-3"
                >
                  <textarea
                    required
                    rows={3}
                    value={responseMap[asg.id] ?? ""}
                    onChange={(e) =>
                      setResponseMap((prev) => ({
                        ...prev,
                        [asg.id]: e.target.value,
                      }))
                    }
                    placeholder="Write your assignment response..."
                    className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-espresso focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                  <button
                    type="submit"
                    disabled={busyAction === `asg-${asg.id}`}
                    className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70"
                  >
                    {asg.submissionStatus
                      ? "Update Submission"
                      : "Submit Assignment"}
                  </button>
                </form>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Assessments */}
      {course.assessments.length > 0 && (
        <section className="rounded-2xl border border-border bg-surface p-6">
          <h3 className="mb-4 font-serif text-[1.5rem] font-semibold text-espresso">
            Assessments &amp; Results
          </h3>
          <div className="space-y-5">
            {course.assessments.map((quiz) => (
              <form
                key={quiz.id}
                onSubmit={(e) => submitAssessment(e, quiz.id)}
                className="rounded-xl border border-border bg-background p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-serif text-[1.35rem] font-semibold text-espresso">
                      {quiz.title}
                    </h4>
                    <p className="text-xs text-secondary">
                      {quiz.description} (Passing score: {quiz.passingScore}%)
                    </p>
                  </div>
                  {quiz.latestAttempt && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-champagne/70 px-3 py-1 text-xs font-semibold text-espresso">
                      <ClipboardCheck className="h-3.5 w-3.5 text-primary" />
                      Latest: {quiz.latestAttempt.scorePercent}%{" "}
                      {quiz.latestAttempt.passed ? "Passed" : "Retry"}
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-4">
                  {quiz.questions.map((q, qIdx) => (
                    <fieldset key={q.id} className="space-y-2">
                      <legend className="text-sm font-medium text-espresso">
                        {qIdx + 1}. {q.prompt}
                      </legend>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, optIdx) => {
                          const checked =
                            (answersMap[quiz.id]?.[q.id] ?? -1) === optIdx;
                          return (
                            <label
                              key={opt}
                              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-xs transition-colors ${
                                checked
                                  ? "border-primary bg-soft-beige text-espresso"
                                  : "border-border bg-surface text-secondary hover:border-secondary/60"
                              }`}
                            >
                              <input
                                type="radio"
                                name={`${quiz.id}-${q.id}`}
                                checked={checked}
                                onChange={() =>
                                  setAnswersMap((prev) => ({
                                    ...prev,
                                    [quiz.id]: {
                                      ...(prev[quiz.id] ?? {}),
                                      [q.id]: optIdx,
                                    },
                                  }))
                                }
                                className="accent-[#5E442F]"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={busyAction === `quiz-${quiz.id}`}
                  className="mt-5 rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70"
                >
                  Submit Assessment
                </button>
              </form>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
