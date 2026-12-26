import "server-only";
import crypto from "node:crypto";

export function isRazorpayConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export function getRazorpayPublicKeyId(): string | null {
  return process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || null;
}

export type RazorpayOrderResult =
  | { configured: false }
  | { configured: true; ok: true; orderId: string; amount: number; currency: string }
  | { configured: true; ok: false; error: string };

export async function createRazorpayOrder(input: {
  amountCents: number;
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrderResult> {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return { configured: false };
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  try {
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: input.amountCents,
        currency: input.currency,
        receipt: input.receipt,
        notes: input.notes ?? {},
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error("[razorpay] Order creation rejected:", response.status, text.slice(0, 200));
      return { configured: true, ok: false, error: "Payment provider rejected order creation." };
    }

    const data = (await response.json()) as {
      id: string;
      amount: number;
      currency: string;
    };

    return {
      configured: true,
      ok: true,
      orderId: data.id,
      amount: data.amount,
      currency: data.currency,
    };
  } catch (error) {
    console.error("[razorpay] Network error:", error instanceof Error ? error.message : error);
    return { configured: true, ok: false, error: "Could not reach payment provider." };
  }
}

/**
 * Verifies Razorpay checkout HMAC-SHA256 signature using timing-safe comparison.
 * Never trust payment success from the browser without this server-side check.
 */
export function verifyRazorpaySignature(input: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret || !input.orderId || !input.paymentId || !input.signature) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${input.orderId}|${input.paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(input.signature, "utf8");

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export async function refundRazorpayPayment(input: {
  providerPaymentId: string;
  amountCents: number;
}): Promise<{ ok: boolean; error?: string; refundId?: string }> {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return { ok: false, error: "Razorpay credentials are not configured." };
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  try {
    const response = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(input.providerPaymentId)}/refund`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount: input.amountCents }),
      }
    );

    if (!response.ok) {
      return { ok: false, error: `Provider rejected refund (${response.status}).` };
    }

    const data = (await response.json()) as { id?: string };
    return { ok: true, refundId: data.id };
  } catch {
    return { ok: false, error: "Network error contacting payment provider." };
  }
}
