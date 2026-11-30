import { NextResponse, type NextRequest } from "next/server";
import { fulfilPayment, validSignature } from "@/lib/paystack";

// Paystack calls this when a payment succeeds, even if the buyer closes the browser.
// Set it in Paystack > Settings > API Keys & Webhooks: https://YOUR-SITE/api/paystack/webhook
export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!validSignature(raw, req.headers.get("x-paystack-signature"))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const event = JSON.parse(raw);
  if (event?.event === "charge.success" && event?.data?.reference) {
    await fulfilPayment(event.data.reference);
  }
  return NextResponse.json({ ok: true });
}
