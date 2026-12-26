import "server-only";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createInitialDemoDatabase, type DemoDatabase } from "@/lib/demo-seed";

const DEMO_TMP_ROOT = path.join(os.tmpdir(), "ecoweave-demo-sandboxes");

// Module-level cache for fast repeated reads within the same Node process
const memoryStores = new Map<string, DemoDatabase>();

function getSandboxPath(sessionId: string): string {
  const safe = sessionId.replace(/[^0-9a-f-]/gi, "");
  if (!/^[0-9a-f-]{36}$/i.test(safe)) {
    throw new Error("Invalid demo session identifier.");
  }
  const resolved = path.resolve(DEMO_TMP_ROOT, `${safe}.json`);
  if (!resolved.startsWith(path.resolve(DEMO_TMP_ROOT))) {
    throw new Error("Invalid sandbox path.");
  }
  return resolved;
}

export async function getDemoDb(sessionId: string): Promise<DemoDatabase> {
  const mem = memoryStores.get(sessionId);
  if (mem) return mem;

  try {
    const raw = await fs.readFile(getSandboxPath(sessionId), "utf8");
    const parsed = JSON.parse(raw) as DemoDatabase;
    memoryStores.set(sessionId, parsed);
    return parsed;
  } catch {
    const fresh = createInitialDemoDatabase();
    await saveDemoDb(sessionId, fresh);
    return fresh;
  }
}

export async function saveDemoDb(sessionId: string, db: DemoDatabase): Promise<void> {
  db.updatedAt = new Date().toISOString();
  memoryStores.set(sessionId, db);
  try {
    await fs.mkdir(DEMO_TMP_ROOT, { recursive: true });
    await fs.writeFile(getSandboxPath(sessionId), JSON.stringify(db), "utf8");
  } catch {
    // Non-fatal on read-only serverless filesystems; memoryStores still holds state.
  }
}

export async function resetDemoDb(sessionId: string): Promise<DemoDatabase> {
  const fresh = createInitialDemoDatabase();
  await saveDemoDb(sessionId, fresh);
  return fresh;
}

export async function destroyDemoDb(sessionId: string): Promise<void> {
  memoryStores.delete(sessionId);
  try {
    await fs.unlink(getSandboxPath(sessionId));
  } catch {
    // Already removed
  }
}

export function nextDemoId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
