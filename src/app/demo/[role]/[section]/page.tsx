import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { DemoShell } from "@/components/demo/demo-shell";
import { DemoWorkspaceClient } from "@/components/demo/demo-workspace-client";
import { getActiveDemoContext } from "@/lib/demo-session";
import { isDemoRole, isValidDemoSection } from "@/lib/demo-shared";
import { getDemoDb } from "@/lib/demo-store";

export const metadata: Metadata = {
  title: "Interactive Demo Mode — EcoWeave Technologies",
  robots: { index: false, follow: false },
};

async function DemoSectionContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ role: string; section: string }>;
}) {
  const { role, section } = await paramsPromise;
  if (!isDemoRole(role) || !isValidDemoSection(role, section)) notFound();

  const ctx = await getActiveDemoContext();
  if (!ctx) redirect("/login");
  if (ctx.role !== role) redirect(`/demo/${ctx.role}`);

  const initialDb = await getDemoDb(ctx.sessionId);

  return (
    <DemoShell role={role} activeSection={section}>
      <DemoWorkspaceClient role={role} section={section} initialDb={initialDb} />
    </DemoShell>
  );
}

export default function DemoSectionPage(props: {
  params: Promise<{ role: string; section: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading demo section...</div>}>
      <DemoSectionContent paramsPromise={props.params} />
    </Suspense>
  );
}
