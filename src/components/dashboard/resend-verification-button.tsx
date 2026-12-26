"use client";

import { useState } from "react";
import { Loader2, MailCheck } from "lucide-react";

export function ResendVerificationButton({ email }: { email: string }) {
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleResend = async () => {
    setSending(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const body = (await response.json()) as {
        message?: string;
        error?: string;
      };
      setFeedback(
        response.ok
          ? body.message ?? "Verification link prepared."
          : body.error ?? "Unable to send verification link."
      );
    } catch {
      setFeedback("Network error while requesting verification link.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <button
        type="button"
        onClick={handleResend}
        disabled={sending}
        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-surface transition-colors hover:bg-espresso disabled:opacity-70"
      >
        {sending ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <MailCheck className="h-3.5 w-3.5" />
        )}
        <span>{sending ? "Sending..." : "Resend Verification"}</span>
      </button>
      {feedback && (
        <p className="text-[0.72rem] text-secondary">{feedback}</p>
      )}
    </div>
  );
}
