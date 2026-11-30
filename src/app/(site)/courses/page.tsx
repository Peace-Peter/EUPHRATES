import Link from "next/link";
import Cover from "@/components/Cover";
import CourseCard from "@/components/CourseCard";
import { IconGrid, IconList, IconSearch } from "@/components/Icons";
import { learnerState, listCourses, pctOf } from "@/lib/catalog";
import { getSession } from "@/lib/session";
import { naira, plural } from "@/lib/format";

export const metadata = { title: "Courses" };
export const dynamic = "force-dynamic";

export default async function Courses({ searchParams }: { searchParams: Promise<{ q?: string; view?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q || "").trim().toLowerCase();
  const view = sp.view === "list" ? "list" : "grid";
  const [all, s] = await Promise.all([listCourses(), getSession()]);
  const st = await learnerState(s?.userId || null);
  const list = all.filter((c) => !q || c.title.toLowerCase().includes(q) || (c.subtitle || "").toLowerCase().includes(q));
  const qs = (v: string) => `/courses?view=${v}${sp.q ? `&q=${encodeURIComponent(sp.q)}` : ""}`;
  return (
    <div className="sw" style={{ paddingTop: 36, paddingBottom: 64 }}>
      <div className="ph">
        <div>
          <h1>Courses</h1>
          <p style={{ margin: "6px 0 0", color: "var(--soft)" }}>Practical SAP S/4HANA lessons for business users and super users.</p>
        </div>
      </div>
      <form className="toolbar" action="/courses">
        <div className="search"><IconSearch /><input name="q" type="search" placeholder="Search courses by name" defaultValue={sp.q || ""} aria-label="Search courses" /></div>
        <input type="hidden" name="view" value={view} />
        <div className="seg" role="group" aria-label="Layout">
          <Link href={qs("grid")} className={view === "grid" ? "on" : ""} style={{ display: "flex", gap: 6, alignItems: "center", padding: "0 12px", height: 40, fontSize: 13, fontWeight: 600, textDecoration: "none", color: view === "grid" ? "var(--bg)" : "var(--soft)", background: view === "grid" ? "var(--ink)" : "" }}><IconGrid />Grid</Link>
          <Link href={qs("list")} className={view === "list" ? "on" : ""} style={{ display: "flex", gap: 6, alignItems: "center", padding: "0 12px", height: 40, fontSize: 13, fontWeight: 600, textDecoration: "none", color: view === "list" ? "var(--bg)" : "var(--soft)", background: view === "list" ? "var(--ink)" : "" }}><IconList />List</Link>
        </div>
      </form>
      {!list.length ? (
        <div className="empty">{all.length ? "No courses match your search." : "Courses are coming soon."}</div>
      ) : view === "grid" ? (
        <div className="grid ccards">
          {list.map((c) => <CourseCard key={c.id} c={c} lessons={c.lessonCount} mins={c.mins} owned={st.owned.has(c.id)} pct={pctOf(c.lessonIds, st.done)} />)}
        </div>
      ) : (
        <div className="listv">
          {list.map((c) => (
            <div className="lrow" key={c.id} style={{ gridTemplateColumns: "120px minmax(0,1fr) 120px 120px" }}>
              <Link className="cover" href={`/courses/${c.slug}`}><Cover c={c} lessons={c.lessonCount} /></Link>
              <div>
                <Link href={`/courses/${c.slug}`} style={{ fontWeight: 600, textDecoration: "none" }}>{c.title}</Link>
                <div style={{ fontSize: 13, color: "var(--faint)" }}>{c.subtitle} · {plural(c.lessonCount, "lesson")}</div>
              </div>
              <span className="hm" style={{ fontWeight: 700 }}>{st.owned.has(c.id) ? <span className="status pub"><i />Enrolled</span> : c.price_kobo > 0 ? naira(c.price_kobo) : "Free"}</span>
              <span><Link className="btn sm" href={`/courses/${c.slug}`}>View course</Link></span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
