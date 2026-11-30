import Link from "next/link";
import { fulfilPayment } from "@/lib/paystack";
import { adminDb } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Payment" };
export const dynamic = "force-dynamic";

// Paystack sends the buyer back here after paying.
export default async function PaymentCallback({ searchParams }: { searchParams: Promise<{ reference?: string; trxref?: string }> }) {
  const sp = await searchParams;
  const reference = sp.reference || sp.trxref || "";
  const s = await requireUser("/my-learning");
  const { data: pay } = await adminDb().from("payments").select("reference,user_id,courses(slug,title)").eq("reference", reference).maybeSingle();

  if (!pay || pay.user_id !== s.userId) {
    return (
      <div className="sw"><div className="auth">
        <h2>Payment not found</h2>
        <p style={{ marginTop: 10 }}>We couldn’t find that payment. If you were charged, contact us with your Paystack receipt.</p>
        <Link href="/my-learning" className="btn">Go to My learning</Link>
      </div></div>
    );
  }
  const result = await fulfilPayment(reference);
  const course = pay.courses as unknown as { slug: string; title: string };
  const ok = result === "granted" || result === "already";
  return (
    <div className="sw"><div className="auth">
      {ok ? (
        <>
          <div className="notice ok">Payment confirmed. Thank you!</div>
          <h2 style={{ marginTop: 16 }}>{course.title}</h2>
          <p style={{ color: "var(--soft)", marginTop: 6 }}>The course is now in My learning.</p>
          <Link href={`/learn/${course.slug}`} className="btn pri" style={{ width: "100%", marginTop: 8 }}>Start learning</Link>
        </>
      ) : (
        <>
          <div className="notice bad">We couldn’t confirm this payment yet.</div>
          <p style={{ marginTop: 14 }}>If you completed payment, refresh this page in a minute. Otherwise you can try again from the course page.</p>
          <Link href={`/courses/${course.slug}`} className="btn">Back to course</Link>
        </>
      )}
      <p style={{ fontSize: 13, color: "var(--faint)", marginTop: 16 }}>Reference: {reference}</p>
    </div></div>
  );
}
