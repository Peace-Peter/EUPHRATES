import Link from "next/link";
import { IconEye } from "@/components/Icons";
import { setPublished } from "@/lib/adminActions";
import type { Course } from "@/lib/format";

export default function EditorHead({ c, tab, lessons }: { c: Course; tab: "curriculum" | "settings"; lessons: number }) {
  const T = (k: string, href: string, label: React.ReactNode) => (
    <Link href={href} style={{ padding: "10px 0 12px", fontWeight: 600, fontSize: 14, color: tab === k ? "var(--ink)" : "var(--soft)", borderBottom: `2px solid ${tab === k ? "var(--blue)" : "transparent"}`, marginBottom: -1, textDecoration: "none" }}>{label}</Link>
  );
  return (
    <>
      <div className="crumbs"><Link href="/admin">Courses</Link><span>/</span><span>{c.title}</span></div>
      <div className="ph">
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <h1>{c.title}</h1>
          <span className={`status ${c.published ? "pub" : "draft"}`}><i />{c.published ? "Published" : "Draft"}</span>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link className="btn" href={`/courses/${c.slug}`}><IconEye />Preview</Link>
          <form action={setPublished}>
            <input type="hidden" name="id" value={c.id} />
            <input type="hidden" name="published" value={c.published ? "0" : "1"} />
            <input type="hidden" name="back" value={tab === "settings" ? `/admin/courses/${c.id}/settings` : `/admin/courses/${c.id}`} />
            <button className={`btn ${c.published ? "" : "pri"}`}>{c.published ? "Unpublish" : "Publish"}</button>
          </form>
        </div>
      </div>
      <div className="tabs">
        {T("curriculum", `/admin/courses/${c.id}`, <>Curriculum<span className="ct">{lessons}</span></>)}
        {T("settings", `/admin/courses/${c.id}/settings`, "Settings")}
      </div>
    </>
  );
}
