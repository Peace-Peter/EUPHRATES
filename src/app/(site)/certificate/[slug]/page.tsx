import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { courseBySlug, learnerState } from "@/lib/catalog";
import { adminDb } from "@/lib/supabase/admin";
import PrintButton from "@/components/PrintButton";

export const metadata = { title: "Certificate" };

export default async function Certificate({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await requireUser(`/certificate/${slug}`);
  const d = await courseBySlug(slug);
  if (!d) notFound();
  const st = await learnerState(s.userId);
  const finished = st.owned.has(d.course.id) && d.lessons.length > 0 && d.lessons.every((l) => st.done.has(l.id));
  if (!finished) {
    return (
      <div className="sw" style={{ padding: "40px 0" }}>
        <div className="empty">Finish every lesson to unlock this certificate. <Link href={`/learn/${slug}`}>Continue course</Link></div>
      </div>
    );
  }
  const { data: last } = await adminDb()
    .from("lesson_progress").select("completed_at").eq("user_id", s.userId)
    .in("lesson_id", d.lessons.map((l) => l.id)).order("completed_at", { ascending: false }).limit(1).single();
  const date = new Date(last?.completed_at || Date.now()).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const certId = `${s.userId.slice(0, 6)}-${d.course.id.slice(0, 6)}`.toUpperCase();
  return (
    <div className="sw" style={{ padding: "28px 0 56px" }}>
      <div className="crumbs noprint"><Link href="/my-learning">My learning</Link><span>/</span><span>Certificate</span></div>
      <div className="cert">
        <p style={{ color: "#4f46e5", fontWeight: 700, letterSpacing: ".04em", margin: 0 }}>EUPHRATES ACADEMY</p>
        <h1 style={{ fontSize: 34, margin: "14px 0 6px", color: "#16181d" }}>Certificate of Completion</h1>
        <p style={{ color: "#646b78" }}>This certifies that</p>
        <div className="nm">{s.profile.full_name || s.email}</div>
        <p style={{ color: "#646b78" }}>has successfully completed</p>
        <h2 style={{ color: "#16181d", fontSize: 22 }}>{d.course.title}</h2>
        <p style={{ color: "#646b78", marginTop: 24, fontSize: 14 }}>{date} · Certificate ID {certId}</p>
      </div>
      <div className="noprint" style={{ display: "flex", gap: 10, justifyContent: "center" }}>
        <PrintButton />
        <Link className="btn" href="/account">Fix name spelling</Link>
      </div>
    </div>
  );
}
