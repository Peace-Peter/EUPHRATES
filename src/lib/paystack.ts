import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { adminDb } from "./supabase/admin";

const API = "https://api.paystack.co";

function key() {
  const k = process.env.PAYSTACK_SECRET_KEY;
  if (!k) throw new Error("PAYSTACK_SECRET_KEY is not set");
  return k;
}

export async function initializePayment(args: {
  email: string;
  amountKobo: number;
  reference: string;
  callbackUrl: string;
  metadata: Record<string, unknown>;
}) {
  const res = await fetch(`${API}/transaction/initialize`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: args.email,
      amount: args.amountKobo,
      currency: "NGN",
      reference: args.reference,
      callback_url: args.callbackUrl,
      metadata: args.metadata,
    }),
  });
  const json = await res.json();
  if (!json.status) throw new Error(json.message || "Paystack could not start the payment");
  return json.data as { authorization_url: string; reference: string };
}

export async function verifyPayment(reference: string) {
  const res = await fetch(`${API}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${key()}` },
    cache: "no-store",
  });
  const json = await res.json();
  if (!json.status) return null;
  return json.data as { status: string; amount: number; currency: string; reference: string; paid_at: string };
}

export function validSignature(rawBody: string, signature: string | null) {
  if (!signature) return false;
  const hash = createHmac("sha512", key()).update(rawBody).digest("hex");
  const a = Buffer.from(hash);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Confirms a payment with Paystack and grants access. Safe to call many times
 * (webhook and the browser redirect may both call it): only the first call that
 * flips the payment from pending to success does the work.
 */
export async function fulfilPayment(reference: string): Promise<"granted" | "already" | "failed" | "unknown"> {
  const db = adminDb();
  const { data: pay } = await db.from("payments").select("*").eq("reference", reference).maybeSingle();
  if (!pay) return "unknown";
  if (pay.status === "success") return "already";

  const tx = await verifyPayment(reference);
  if (!tx || tx.status !== "success" || tx.currency !== "NGN" || tx.amount < pay.amount_kobo) {
    if (tx && ["failed", "abandoned", "reversed"].includes(tx.status)) {
      await db.from("payments").update({ status: "failed" }).eq("reference", reference).eq("status", "pending");
    }
    return "failed";
  }

  const { data: won } = await db
    .from("payments")
    .update({ status: "success", paid_at: tx.paid_at || new Date().toISOString() })
    .eq("reference", reference)
    .eq("status", "pending")
    .select("reference");
  if (!won || won.length === 0) return "already";

  await db
    .from("enrollments")
    .upsert({ user_id: pay.user_id, course_id: pay.course_id, source: "purchase" }, { onConflict: "user_id,course_id" });
  return "granted";
}
