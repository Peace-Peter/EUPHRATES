import Link from "next/link";
import Cover from "@/components/Cover";
import { IconDots, IconGrid, IconList, IconPlus, IconSearch } from "@/components/Icons";
import { listCourses, type CourseRow } from "@/lib/catalog";
import { createCourse, setPublished } from "@/lib/adminActions";
import { naira, plural } from "@/lib/format";

export const metadata = { title: "Admin · Courses" };

function Status({ c }: { c: CourseRow }) {
  return <span className={`status ${c.published ? "pub" : "draft"}`}><i />{c.published ? "Published" : "Draft"}</span>;
}

function Menu({ c, back }: { c: CourseRow; back: string }) {
  return (
    <details className="menuwrap">
      <summary className="kebab" aria-label="More actions"><IconDots /></summary>
      <div className="menu" role="menu">
        <Link href={`/admin/courses/${c.id}`}>Edit curriculum</Link>
        <Link href={`/admin/courses/${c.id}/settings`}>Course settings</Link>
        <Link href={`/courses/${c.slug}`}>View course page</Link>
        <form action={setPublished}>
          <input type="hidden" name="id" value={c.id} />
          <input type="hidden" name="published" value={c.published ? "0" : "1"} />
          <input type="hidden" name="back" value={back} />
          <button>{c.published ? "Unpublish" : "Publish"}</button>
        </form>
      </div>
    </details>
  );
}

export default async function AdminCourses({ searchParams }: { searchParams: Promise<{ tab?: string; q?: string; view?: string }> }) {
  const sp = await searchParams;
  const all = await listCourses(true);
  const P = all.filter((c) => c.published), D = all.filter((c) => !c.published);
  const tab = sp.tab === "pub" ? "pub" : sp.tab === "draft" ? "draft" : "all";
  const view = sp.view === "list" ? "list" : "grid";
  const q = (sp.q || "").toLowerCase();
  const list = (tab === "pub" ? P : tab === "draft" ? D : all).filter((c) => !q || c.title.toLowerCase().includes(q));
  const url = (o: Record<string, string>) => {
    const u = new URLSearchParams({ ...(tab !== "all" ? { tab } : {}), ...(view !== "grid" ? { view } : {}), ...(sp.q ? { q: sp.q } : {}), ...o });
    for (const [k, v] of [...u.entries()]) if (!v || (k === "tab" && v === "all") || (k === "view" && v === "grid")) u.delete(k);
    const s = u.toString();
    return `/admin${s ? `?${s}` : ""}`;
  };
  const back = url({});
  const Tab = ({ k, t, n }: { k: string; t: string; n: number }) => (
    <Link href={url({ tab: k })} className={tab === k ? "on" : ""} style={{ padding: "10px 0 12px", fontWeight: 600, fontSize: 14, color: tab === k ? "var(--ink)" : "var(--soft)", borderBottom: `2px solid ${tab === k ? "var(--blue)" : "transparent"}`, marginBottom: -1, textDecoration: "none" }}>
      {t}<span className="ct">{n}</span>
    </Link>
  );
  const segStyle = (on: boolean) => ({ display: "flex", gap: 6, alignItems: "center", padding: "0 12px", height: 40, fontSize: 13, fontWeight: 600, textDecoration: "none", color: on ? "var(--bg)" : "var(--soft)", background: on ? "var(--ink)" : "" });

  return (
    <>
      <div className="ph">
        <h1>Courses</h1>
        <form action={createCourse}><button className="btn pri"><IconPlus />New course</button></form>
      </div>
      <div className="tabs"><Tab k="all" t="All" n={all.length} /><Tab k="pub" t="Published" n={P.length} /><Tab k="draft" t="Drafts" n={D.length} /></div>
      <form className="toolbar" action="/admin">
        {tab !== "all" && <input type="hidden" name="tab" value={tab} />}
        {view !== "grid" && <input type="hidden" name="view" value={view} />}
        <div className="search"><IconSearch /><input name="q" type="search" placeholder="Search courses by name" defaultValue={sp.q || ""} aria-label="Search courses" /></div>
        <div className="seg" role="group" aria-label="Layout">
          <Link href={url({ view: "grid" })} style={segStyle(view === "grid")}><IconGrid />Grid</Link>
          <Link href={url({ view: "list" })} style={segStyle(view === "list")}><IconList />List</Link>
        </div>
      </form>
      {!list.length ? (
        <div className="empty">{all.length ? "No courses match." : "No courses yet. Create your first one."}</div>
      ) : view === "grid" ? (
        <div className="grid">
          {list.map((c) => (
            <div className="card" key={c.id}>
              <Link className="cover" href={`/admin/courses/${c.id}`}><Cover c={c} lessons={c.lessonCount} /></Link>
              <div className="b">
                <Link className="t" href={`/admin/courses/${c.id}`}>{c.title}</Link>
                <span className="s">{plural(c.lessonCount, "lesson")} · {c.price_kobo > 0 ? naira(c.price_kobo) : "Free"}</span>
              </div>
              <div className="ft"><Status c={c} /><Menu c={c} back={back} /></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="listv">
          {list.map((c) => (
            <div className="lrow" key={c.id}>
              <Link className="cover" href={`/admin/courses/${c.id}`}><Cover c={c} lessons={c.lessonCount} /></Link>
              <div>
                <Link href={`/admin/courses/${c.id}`} style={{ fontWeight: 600, textDecoration: "none" }}>{c.title}</Link>
                <div style={{ fontSize: 13, color: "var(--faint)" }}>{c.subtitle}</div>
              </div>
              <span className="hm" style={{ fontSize: 13, color: "var(--soft)" }}>{plural(c.lessonCount, "lesson")}<br />{c.price_kobo > 0 ? naira(c.price_kobo) : "Free"}</span>
              <span className="hm"><Status c={c} /></span>
              <Menu c={c} back={back} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
