import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_UPLOAD_MIMES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "text/plain",
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

const EXT_BY_MIME: Record<string, string> = {
  "application/pdf": ".pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "application/msword": ".doc",
  "text/plain": ".txt",
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
};

export function isS3StorageConfigured(): boolean {
  return Boolean(
    process.env.S3_ENDPOINT &&
      process.env.S3_BUCKET &&
      process.env.S3_ACCESS_KEY_ID &&
      process.env.S3_SECRET_ACCESS_KEY
  );
}

export function getStorageStatusSummary(): {
  provider: "S3" | "LOCAL";
  configuredForProduction: boolean;
  note: string;
} {
  if (isS3StorageConfigured()) {
    return {
      provider: "S3",
      configuredForProduction: true,
      note: "S3-compatible object storage credentials detected.",
    };
  }
  return {
    provider: "LOCAL",
    configuredForProduction: false,
    note: "Using private local disk storage (uploads/). Configure S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID, and S3_SECRET_ACCESS_KEY for multi-instance production deployments.",
  };
}

export function sanitizeFilename(rawName: string, mimeType: string): string {
  const ext = EXT_BY_MIME[mimeType] ?? "";
  const cleaned = path
    .basename(rawName)
    .replace(/[^\w.\-\s()]/g, "_")
    .trim()
    .slice(0, 120);
  return cleaned || `document${ext}`;
}

export function generateStorageKey(mimeType: string): string {
  const ext = EXT_BY_MIME[mimeType] ?? "";
  return `${crypto.randomUUID()}${ext}`;
}

function hmac(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data).digest();
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function buildS3SignedHeaders(params: {
  method: "PUT" | "GET";
  key: string;
  bodyHash: string;
  contentType?: string;
}): { url: string; headers: Record<string, string> } {
  const endpoint = process.env.S3_ENDPOINT!.replace(/\/+$/, "");
  const bucket = process.env.S3_BUCKET!;
  const region = process.env.S3_REGION || "auto";
  const accessKey = process.env.S3_ACCESS_KEY_ID!;
  const secretKey = process.env.S3_SECRET_ACCESS_KEY!;

  const urlObj = new URL(`${endpoint}/${bucket}/${encodeURIComponent(params.key)}`);
  const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const service = "s3";

  const canonicalHeadersList: Array<[string, string]> = [
    ["host", urlObj.host],
    ["x-amz-content-sha256", params.bodyHash],
    ["x-amz-date", amzDate],
  ];
  if (params.contentType) {
    canonicalHeadersList.push(["content-type", params.contentType]);
  }
  canonicalHeadersList.sort((a, b) => a[0].localeCompare(b[0]));

  const canonicalHeaders = canonicalHeadersList
    .map(([k, v]) => `${k}:${v}\n`)
    .join("");
  const signedHeaders = canonicalHeadersList.map(([k]) => k).join(";");

  const canonicalRequest = [
    params.method,
    urlObj.pathname,
    "",
    canonicalHeaders,
    signedHeaders,
    params.bodyHash,
  ].join("\n");

  const scope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    scope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmac(`AWS4${secretKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign)
    .digest("hex");

  const headers: Record<string, string> = {
    "x-amz-content-sha256": params.bodyHash,
    "x-amz-date": amzDate,
    Authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  };
  if (params.contentType) headers["Content-Type"] = params.contentType;

  return { url: urlObj.toString(), headers };
}

export async function storePrivateFile(params: {
  storageKey: string;
  buffer: Buffer;
  mimeType: string;
}): Promise<"S3" | "LOCAL"> {
  if (isS3StorageConfigured()) {
    const bodyHash = sha256Hex(params.buffer);
    const { url, headers } = buildS3SignedHeaders({
      method: "PUT",
      key: params.storageKey,
      bodyHash,
      contentType: params.mimeType,
    });
    const res = await fetch(url, {
      method: "PUT",
      headers,
      body: new Uint8Array(params.buffer),
    });
    if (!res.ok) {
      throw new Error(`S3 upload rejected with status ${res.status}`);
    }
    return "S3";
  }

  await fs.mkdir(UPLOAD_ROOT, { recursive: true });
  const resolved = path.resolve(UPLOAD_ROOT, path.basename(params.storageKey));
  if (!resolved.startsWith(path.resolve(UPLOAD_ROOT))) {
    throw new Error("Invalid storage path.");
  }
  await fs.writeFile(resolved, params.buffer);
  return "LOCAL";
}

export async function readPrivateFile(params: {
  storageKey: string;
  storageProvider?: string | null;
}): Promise<Buffer> {
  if (params.storageProvider === "S3" && isS3StorageConfigured()) {
    const { url, headers } = buildS3SignedHeaders({
      method: "GET",
      key: params.storageKey,
      bodyHash: sha256Hex(""),
    });
    const res = await fetch(url, { method: "GET", headers });
    if (!res.ok) {
      throw new Error(`S3 read failed with status ${res.status}`);
    }
    return Buffer.from(await res.arrayBuffer());
  }

  const resolved = path.resolve(UPLOAD_ROOT, path.basename(params.storageKey));
  if (!resolved.startsWith(path.resolve(UPLOAD_ROOT))) {
    throw new Error("Forbidden storage path.");
  }
  return fs.readFile(resolved);
}
