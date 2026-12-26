import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { DemoShell } from "@/components/demo/demo-shell";
import { DemoWorkspaceClient } from "@/components/demo/demo-workspace-client";
import { getActiveDemoContext } from "@/lib/demo-session";
import { isDemoRole } from "@/lib/demo-shared";
import { getDemoDb } from "@/lib/demo-store";

export const metadata: Metadata = {
  title: "Interactive Demo Mode — EcoWeave Technologies",
  robots: { index: false, follow: false },
};

async function DemoRoleContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ role: string }>;
}) {
  const { role } = await paramsPromise;
  if (!isDemoRole(role)) notFound();

  const ctx = await getActiveDemoContext();
  if (!ctx) redirect("/login");
  if (ctx.role !== role) redirect(`/demo/${ctx.role}`);

  const initialDb = await getDemoDb(ctx.sessionId);

  return (
    <DemoShell role={role} activeSection="overview">
      <DemoWorkspaceClient role={role} section="overview" initialDb={initialDb} />
    </DemoShell>
  );
}

export default function DemoRolePage(props: {
  params: Promise<{ role: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading interactive demo...</div>}>
      <DemoRoleContent paramsPromise={props.params} />
    </Suspense>
  );
}
