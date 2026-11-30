import { notFound } from "next/navigation";
import Cover from "@/components/Cover";
import { adminDb } from "@/lib/supabase/admin";
import { deleteCourse, saveCourse } from "@/lib/adminActions";
import type { Course } from "@/lib/format";
import EditorHead from "../EditorHead";

export const metadata = { title: "Admin · Course settings" };

const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const AUDIENCES = ["Business users", "Super users", "Business and super users", "Consultants"];

export default async function Settings({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; new?: string; del?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const db = adminDb();
  const { data } = await db.from("courses").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const c = data as Course;
  const { count } = await db.from("lessons").select("id", { count: "exact", head: true }).eq("course_id", id);
  return (
    <>
      <EditorHead c={c} tab="settings" lessons={count || 0} />
      {sp.saved && <div className="notice ok" style={{ marginBottom: 16, maxWidth: 780 }}>Changes saved.</div>}
      {sp.new && <div className="notice" style={{ marginBottom: 16, maxWidth: 780 }}>New course created as a draft. Give it a name and price, then add lessons under Curriculum.</div>}
      <form action={saveCourse} className="panel" style={{ maxWidth: 780 }}>
        <input type="hidden" name="id" value={c.id} />
        <h2>Course details</h2>
        <label className="f" htmlFor="t">Course name</label>
        <input id="t" name="title" required defaultValue={c.title} autoFocus={!!sp.new} />
        <label className="f" htmlFor="s">Short description</label>
        <input id="s" name="subtitle" defaultValue={c.subtitle || ""} />
        <div className="hint">Shown under the course name.</div>
        <div className="two">
          <div>
            <label className="f" htmlFor="p">Price (₦)</label>
            <input id="p" name="price" inputMode="decimal" defaultValue={c.price_kobo / 100} />
            <div className="hint">0 makes the course free.</div>
          </div>
          <div><label className="f" htmlFor="pos">Position in catalogue</label><input id="pos" name="position" type="number" defaultValue={c.position} /></div>
        </div>
        <div className="two">
          <div><label className="f" htmlFor="lv">Level</label><select id="lv" name="level" defaultValue={c.level || "Beginner"}>{LEVELS.map((x) => <option key={x}>{x}</option>)}</select></div>
          <div><label className="f" htmlFor="au">Audience</label><select id="au" name="audience" defaultValue={c.audience || "Business users"}>{AUDIENCES.map((x) => <option key={x}>{x}</option>)}</select></div>
        </div>
        <label className="f" htmlFor="d">About this course</label>
        <textarea id="d" name="description" defaultValue={c.description || ""} />
        <label className="f" htmlFor="o">What you’ll learn</label>
        <textarea id="o" name="outcomes" defaultValue={c.outcomes || ""} placeholder="One point per line" />
        <div className="hint">One point per line. Shown as a checklist on the course page.</div>
        <label className="f" htmlFor="w">Who this course is for</label>
        <textarea id="w" name="for_who" defaultValue={c.for_who || ""} placeholder="One point per line" style={{ minHeight: 80 }} />
        <label className="f" htmlFor="r">Requirements</label>
        <textarea id="r" name="requirements" defaultValue={c.requirements || ""} placeholder="One point per line" style={{ minHeight: 80 }} />

        <h2 style={{ marginTop: 28 }}>Cover</h2>
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap", marginTop: 12 }}>
          <div className="cover" style={{ width: 240, borderRadius: 8, border: "1px solid var(--line)" }}><Cover c={c} lessons={count || 3} /></div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <label className="f" htmlFor="ct" style={{ marginTop: 0 }}>Cover title</label><input id="ct" name="cover_title" defaultValue={c.cover_title || ""} placeholder="e.g. Asset Accounting" />
            <label className="f" htmlFor="cg">Cover tag</label><input id="cg" name="cover_tag" defaultValue={c.cover_tag || ""} placeholder="e.g. S/4HANA Public Cloud" />
          </div>
        </div>
        <label className="f" htmlFor="cu">Or use your own image (link)</label>
        <input id="cu" name="cover_url" defaultValue={c.cover_url || ""} placeholder="https://…" />
        <div className="hint">Paste an https link to a 16:9 image (at least 1280 × 720). Leave empty to use the generated cover.</div>
        <label className="f" htmlFor="sl">Web address</label>
        <input id="sl" name="slug" defaultValue={c.slug} />
        <div className="hint">yoursite.com/courses/{c.slug}</div>
        <div style={{ marginTop: 22 }}><button className="btn pri">Save changes</button></div>
      </form>

      <form action={deleteCourse} className="panel" style={{ maxWidth: 780, marginTop: 20 }}>
        <input type="hidden" name="id" value={c.id} />
        <h2>Delete course</h2>
        <p style={{ color: "var(--soft)", marginTop: 8 }}>Removes the course and all its lessons. Courses that someone has paid for can’t be deleted; unpublish them instead.</p>
        {sp.del === "paid" && <div className="notice bad" style={{ marginBottom: 12 }}>This course has paid students, so it can’t be deleted. Unpublish it instead.</div>}
        {sp.del === "1" && <div className="notice bad" style={{ marginBottom: 12 }}>Type DELETE to confirm.</div>}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input name="confirm" placeholder="Type DELETE" style={{ maxWidth: 200 }} aria-label="Type DELETE to confirm" />
          <button className="btn red">Delete course</button>
        </div>
      </form>
    </>
  );
}
