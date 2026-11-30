import { adminDb } from "@/lib/supabase/admin";
import { naira } from "@/lib/format";

export const metadata = { title: "Admin · Sales" };

export default async function Sales() {
  const { data } = await adminDb()
    .from("payments")
    .select("reference, amount_kobo, status, created_at, paid_at, profiles(email, full_name), courses(title)")
    .order("created_at", { ascending: false })
    .limit(500);
  const ok = (data || []).filter((p) => p.status === "success");
  const month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
  const total = ok.reduce((n, p) => n + Number(p.amount_kobo), 0);
  const thisMonth = ok.filter((p) => p.paid_at && new Date(p.paid_at) >= month).reduce((n, p) => n + Number(p.amount_kobo), 0);
  const byCourse = new Map<string, { n: number; k: number }>();
  for (const p of ok) { const t = (p.courses as unknown as { title: string })?.title || "—"; const v = byCourse.get(t) || { n: 0, k: 0 }; v.n++; v.k += Number(p.amount_kobo); byCourse.set(t, v); }
  return (
    <>
      <div className="ph"><h1>Sales</h1></div>
      <div className="kpis">
        <div className="panel kpi"><b>{naira(thisMonth)}</b><span>This month</span></div>
        <div className="panel kpi"><b>{naira(total)}</b><span>All time</span></div>
        <div className="panel kpi"><b>{ok.length}</b><span>Courses sold</span></div>
      </div>
      {byCourse.size > 0 && (
        <div className="panel" style={{ padding: 0, overflow: "auto", marginBottom: 20 }}>
          <table><thead><tr><th>Course</th><th style={{ textAlign: "right" }}>Sold</th><th style={{ textAlign: "right" }}>Revenue</th></tr></thead>
            <tbody>{[...byCourse].map(([t, v]) => <tr key={t}><td>{t}</td><td className="n">{v.n}</td><td className="n">{naira(v.k)}</td></tr>)}</tbody></table>
        </div>
      )}
      <h2 style={{ marginBottom: 12 }}>All payments</h2>
      <p style={{ color: "var(--soft)", fontSize: 14, marginTop: -4 }}>Amounts before Paystack fees. Your Paystack dashboard shows settlements and refunds.</p>
      <div className="panel" style={{ padding: 0, overflow: "auto" }}>
        <table className="stack">
          <thead><tr><th>Date</th><th>Buyer</th><th>Course</th><th>Amount</th><th>Status</th><th>Reference</th></tr></thead>
          <tbody>
            {(data || []).map((p) => {
              const b = p.profiles as unknown as { email: string; full_name: string };
              return (
                <tr key={p.reference}>
                  <td>{new Date(p.created_at).toLocaleDateString("en-GB")}</td>
                  <td>{b?.full_name || b?.email}</td>
                  <td>{(p.courses as unknown as { title: string })?.title}</td>
                  <td className="n">{naira(p.amount_kobo)}</td>
                  <td>{p.status === "success" ? <span className="status pub"><i />Paid</span> : p.status === "failed" ? "Failed" : "Started, not paid"}</td>
                  <td style={{ fontSize: 12, color: "var(--faint)" }}>{p.reference}</td>
                </tr>
              );
            })}
            {!data?.length && <tr><td colSpan={6} style={{ color: "var(--soft)" }}>No sales yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
