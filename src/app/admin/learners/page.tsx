import { adminDb } from "@/lib/supabase/admin";
import { grantAccess, revokeAccess } from "@/lib/adminActions";
import { listCourses } from "@/lib/catalog";

export const metadata = { title: "Admin · Learners" };

export default async function Learners({ searchParams }: { searchParams: Promise<{ msg?: string; q?: string }> }) {
  const sp = await searchParams;
  const db = adminDb();
  const courses = await listCourses(true);
  let q = db.from("enrollments").select("id, source, created_at, user_id, course_id, profiles!inner(email, full_name)").order("created_at", { ascending: false }).limit(500);
  if (sp.q) q = q.ilike("profiles.email", `%${sp.q}%`);
  const { data: rows } = await q;
  const ids = [...new Set((rows || []).map((r) => r.user_id as string))];
  const { data: prog } = ids.length ? await db.from("lesson_progress").select("user_id, lesson_id").in("user_id", ids) : { data: [] };
  const doneBy = new Map<string, Set<string>>();
  for (const p of prog || []) { if (!doneBy.has(p.user_id)) doneBy.set(p.user_id, new Set()); doneBy.get(p.user_id)!.add(p.lesson_id); }
  const byId = new Map(courses.map((c) => [c.id, c]));
  const pct = (u: string, cid: string) => { const c = byId.get(cid); if (!c || !c.lessonIds.length) return 0; const d = doneBy.get(u); return Math.round((c.lessonIds.filter((i) => d?.has(i)).length / c.lessonIds.length) * 100); };
  const completions = (rows || []).filter((r) => pct(r.user_id, r.course_id) === 100).length;

  return (
    <>
      <div className="ph"><h1>Learners</h1></div>
      <div className="kpis">
        <div className="panel kpi"><b>{ids.length}</b><span>Learners</span></div>
        <div className="panel kpi"><b>{rows?.length || 0}</b><span>Enrolments</span></div>
        <div className="panel kpi"><b>{completions}</b><span>Completions</span></div>
      </div>
      {sp.msg && <div className="notice" style={{ marginBottom: 16 }}>{sp.msg}</div>}
      <form action={grantAccess} className="panel" style={{ marginBottom: 20 }}>
        <h2>Give course access</h2>
        <p style={{ color: "var(--soft)", fontSize: 14, margin: "6px 0 0" }}>For someone who paid you directly by bank transfer. They must sign up first.</p>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr) auto", gap: 12, alignItems: "end" }}>
          <div><label className="f" htmlFor="ge">Learner’s email</label><input id="ge" name="email" type="email" required /></div>
          <div><label className="f" htmlFor="gc">Course</label><select id="gc" name="course_id">{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
          <button className="btn pri">Give access</button>
        </div>
      </form>
      <form className="toolbar"><div className="search"><input name="q" type="search" placeholder="Search by email" defaultValue={sp.q || ""} aria-label="Search by email" /></div><button className="btn">Search</button></form>
      <div className="panel" style={{ padding: 0, overflow: "auto" }}>
        <table className="stack">
          <thead><tr><th>Learner</th><th>Course</th><th>How</th><th>Progress</th><th>Since</th><th></th></tr></thead>
          <tbody>
            {(rows || []).map((r) => {
              const p = r.profiles as unknown as { email: string; full_name: string };
              const v = pct(r.user_id, r.course_id);
              return (
                <tr key={r.id}>
                  <td><b>{p.full_name || "—"}</b><div style={{ fontSize: 13, color: "var(--faint)" }}>{p.email}</div></td>
                  <td>{byId.get(r.course_id)?.title || "—"}</td>
                  <td>{r.source === "manual" ? "Given by you" : "Paid online"}</td>
                  <td><div style={{ display: "flex", gap: 8, alignItems: "center" }}><div className="pbar" style={{ margin: 0, width: 80 }}><i style={{ width: `${v}%` }} /></div><span style={{ fontSize: 13, color: "var(--soft)" }}>{v}%</span></div></td>
                  <td>{new Date(r.created_at).toLocaleDateString("en-GB")}</td>
                  <td>{r.source === "manual" && <form action={revokeAccess}><input type="hidden" name="id" value={r.id} /><button className="btn sm red">Remove</button></form>}</td>
                </tr>
              );
            })}
            {!rows?.length && <tr><td colSpan={6} style={{ color: "var(--soft)" }}>No learners yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
