import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import {
  DEMO_COOKIE_NAME,
  DEMO_SESSION_COOKIE_NAME,
  isDemoRole,
  type DemoRole,
} from "@/lib/demo-shared";

/**
 * Isolated read/write SANDBOX cookie signer.
 * IMPORTANT: Never accepted by any real Auth.js route, DAL helper, or production API.
 */
function getDemoSigningSecret(): string {
  const envSecret = process.env.AUTH_SECRET;
  if (envSecret && envSecret.length >= 16) {
    return `demo-sandbox:${envSecret}`;
  }
  return crypto
    .createHash("sha256")
    .update("ecoweave-isolated-demo-sandbox-v2")
    .digest("hex");
}

function hmacSign(payload: string): string {
  return crypto
    .createHmac("sha256", getDemoSigningSecret())
    .update(payload)
    .digest("hex")
    .slice(0, 32);
}

function verifySigned(raw: string | undefined | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const idx = raw.lastIndexOf(".");
  if (idx <= 0) return null;
  const payload = raw.slice(0, idx);
  const sig = raw.slice(idx + 1);
  const expected = hmacSign(payload);
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return null;
  return crypto.timingSafeEqual(a, b) ? payload : null;
}

export function signDemoRoleCookie(role: DemoRole): string {
  return `${role}.${hmacSign(role)}`;
}

export function verifyDemoRoleCookie(raw: string | undefined | null): DemoRole | null {
  const payload = verifySigned(raw);
  return isDemoRole(payload) ? payload : null;
}

export function generateDemoSessionId(): string {
  return crypto.randomUUID();
}

export function signDemoSessionCookie(sid: string): string {
  return `${sid}.${hmacSign(sid)}`;
}

export function verifyDemoSessionCookie(raw: string | undefined | null): string | null {
  const payload = verifySigned(raw);
  if (!payload || !/^[0-9a-f-]{36}$/i.test(payload)) return null;
  return payload;
}

export async function getActiveDemoContext(): Promise<{
  role: DemoRole;
  sessionId: string;
} | null> {
  const store = await cookies();
  const role = verifyDemoRoleCookie(store.get(DEMO_COOKIE_NAME)?.value);
  const sessionId = verifyDemoSessionCookie(store.get(DEMO_SESSION_COOKIE_NAME)?.value);
  if (!role || !sessionId) return null;
  return { role, sessionId };
}

export async function getActiveDemoRole(): Promise<DemoRole | null> {
  const ctx = await getActiveDemoContext();
  return ctx?.role ?? null;
}
