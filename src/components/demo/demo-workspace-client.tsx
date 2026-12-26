"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { DemoAdminInteractive } from "@/components/demo/demo-role-admin";
import { DemoMentorInteractive } from "@/components/demo/demo-role-mentor";
import {
  DemoAmbassadorInteractive,
  DemoInstructorInteractive,
  DemoPartnerInteractive,
} from "@/components/demo/demo-role-others";
import { DemoStudentInteractive } from "@/components/demo/demo-role-student";
import type { DemoDatabase } from "@/lib/demo-seed";
import type { DemoRole } from "@/lib/demo-shared";

export function DemoWorkspaceClient({
  role,
  section,
  initialDb,
}: {
  role: DemoRole;
  section: string;
  initialDb: DemoDatabase;
}) {
  const [db, setDb] = useState<DemoDatabase>(initialDb);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);

  const runAction = async (
    action: string,
    payload: Record<string, unknown> = {}
  ): Promise<boolean> => {
    setBusy(true);
    setToast(null);
    try {
      const res = await fetch("/api/demo/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, payload }),
      });
      const data = (await res.json()) as {
        db?: DemoDatabase;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.db) {
        setToast({ ok: false, text: data.error ?? "Demo action failed." });
        return false;
      }
      setDb(data.db);
      setToast({ ok: true, text: data.message ?? "Saved in demo sandbox." });
      return true;
    } catch {
      setToast({ ok: false, text: "Network error running demo action." });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const onRefreshDb = (next: DemoDatabase, msg: string) => {
    setDb(next);
    setToast({ ok: true, text: msg });
  };

  const shared = { db, section, busy, runAction, onRefreshDb };

  return (
    <div className="space-y-4">
      {toast && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
            toast.ok
              ? "border-primary/30 bg-soft-beige text-espresso"
              : "border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]"
          }`}
        >
          {toast.ok ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {role === "student" && <DemoStudentInteractive {...shared} />}
      {role === "mentor" && <DemoMentorInteractive {...shared} />}
      {role === "admin" && <DemoAdminInteractive {...shared} />}
      {role === "ambassador" && <DemoAmbassadorInteractive {...shared} />}
      {role === "partner" && <DemoPartnerInteractive {...shared} />}
      {role === "instructor" && <DemoInstructorInteractive {...shared} />}
    </div>
  );
}
