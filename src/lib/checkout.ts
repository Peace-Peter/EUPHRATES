"use server";
import { randomBytes } from "crypto";
import { redirect } from "next/navigation";
import { getSession } from "./session";
import { adminDb } from "./supabase/admin";
import { initializePayment } from "./paystack";
import { siteUrl, type Course } from "./format";

// Starts a Paystack payment for one course.
export async function startCheckout(formData: FormData) {
  const courseId = String(formData.get("course_id") || "");
  const db = adminDb();
  const { data: course } = await db.from("courses").select("*").eq("id", courseId).eq("published", true).maybeSingle();
  if (!course) redirect("/courses");
  const c = course as Course;
  const back = `/courses/${c.slug}`;

  const session = await getSession();
  if (!session) redirect(`/login?mode=signup&next=${encodeURIComponent(back)}`);

  const { data: already } = await db.from("enrollments").select("id").eq("user_id", session.userId).eq("course_id", c.id).maybeSingle();
  if (already) redirect(`/learn/${c.slug}`);

  if (c.price_kobo <= 0) {
    await db.from("enrollments").upsert({ user_id: session.userId, course_id: c.id, source: "manual" }, { onConflict: "user_id,course_id" });
    redirect(`/learn/${c.slug}`);
  }

  const reference = `EA-${Date.now()}-${randomBytes(4).toString("hex")}`;
  await db.from("payments").insert({ reference, user_id: session.userId, course_id: c.id, amount_kobo: c.price_kobo });

  let url: string;
  try {
    const init = await initializePayment({
      email: session.email,
      amountKobo: c.price_kobo,
      reference,
      callbackUrl: `${siteUrl()}/payment/callback`,
      metadata: { course: c.title, course_id: c.id },
    });
    url = init.authorization_url;
  } catch (e) {
    await db.from("payments").update({ status: "failed" }).eq("reference", reference);
    redirect(`${back}?error=${encodeURIComponent((e as Error).message)}`);
  }
  redirect(url);
}
