import Link from "next/link";
import { notFound } from "next/navigation";
import { adminDb } from "@/lib/supabase/admin";
import { bunnyEmbedUrl } from "@/lib/bunny";
import { addLesson, deleteLesson, moveLesson, saveLesson } from "@/lib/adminActions";
import { chapters, type Course, type Lesson } from "@/lib/format";
import { IconDown, IconPlay, IconPlus, IconText, IconUp } from "@/components/Icons";
import EditorHead from "./EditorHead";

export const metadata = { title: "Admin · Curriculum" };

export default async function Curriculum({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ lesson?: string; saved?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const db = adminDb();
  const { data: c } = await db.from("courses").select("*").eq("id", id).maybeSingle();
  if (!c) notFound();
  const { data: rows } = await db.from("lessons").select("*").eq("course_id", id).order("position");
  const ls = (rows || []) as Lesson[];
  const sel = ls.find((l) => l.id === sp.lesson) || ls[0];
  const chs = chapters(ls);
  const embed = sel?.bunny_video_id ? bunnyEmbedUrl(sel.bunny_video_id) : null;

  const mv = (l: Lesson, dir: number, icon: React.ReactNode, label: string) => (
    <form action={moveLesson} className="inline">
      <input type="hidden" name="course_id" value={id} /><input type="hidden" name="id" value={l.id} /><input type="hidden" name="dir" value={dir} />
      <button aria-label={label}>{icon}</button>
    </form>
  );

  return (
    <>
      <EditorHead c={c as Course} tab="curriculum" lessons={ls.length} />
      <div className="ed">
        <div>
          <div className="curr">
            {chs.map((ch, k) => (
              <div className="chap" key={ch.name + k}>
                <div className="h">
                  <span>{ch.name}</span>
                  <form action={addLesson} className="inline">
                    <input type="hidden" name="course_id" value={id} /><input type="hidden" name="section" value={ch.name} />
                    <button className="btn sm ghost"><IconPlus />Lesson</button>
                  </form>
                </div>
                {(ch.items as Lesson[]).map((l) => (
                  <div key={l.id} className={`les ${l.id === sel?.id ? "on" : ""}`}>
                    {l.bunny_video_id ? <IconPlay /> : <IconText />}
                    <Link href={`/admin/courses/${id}?lesson=${l.id}`} style={{ textDecoration: "none", flex: 1 }}>{l.title}</Link>
                    <span className="x">{mv(l, -1, <IconUp />, "Move up")}{mv(l, 1, <IconDown />, "Move down")}</span>
                  </div>
                ))}
              </div>
            ))}
            {!ls.length && <div style={{ padding: 18, color: "var(--soft)", fontSize: 14 }}>No lessons yet.</div>}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
            <form action={addLesson}><input type="hidden" name="course_id" value={id} /><input type="hidden" name="section" value={chs.at(-1)?.name || "Chapter 1"} /><button className="btn"><IconPlus />Add lesson</button></form>
            <form action={addLesson}><input type="hidden" name="course_id" value={id} /><input type="hidden" name="new_chapter" value="1" /><button className="btn"><IconPlus />New chapter</button></form>
          </div>
        </div>
        <div>
          {sel ? (
            <form action={saveLesson} className="panel" key={sel.id}>
              <input type="hidden" name="course_id" value={id} /><input type="hidden" name="id" value={sel.id} />
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <h2>Edit lesson</h2>
                <span style={{ fontSize: 13, color: "var(--faint)" }}>Lesson {ls.indexOf(sel) + 1} of {ls.length}</span>
              </div>
              {sp.saved && <div className="notice ok" style={{ marginTop: 12 }}>Lesson saved.</div>}
              <label className="f" htmlFor="lt">Lesson title</label>
              <input id="lt" name="title" required defaultValue={sel.title} />
              <div className="two">
                <div>
                  <label className="f" htmlFor="lc">Chapter</label>
                  <input id="lc" name="section" list="chlist" defaultValue={sel.section || "Lessons"} />
                  <datalist id="chlist">{chs.map((x, k) => <option key={k} value={x.name} />)}</datalist>
                </div>
                <div><label className="f" htmlFor="lm">Duration (minutes)</label><input id="lm" name="duration_min" type="number" min={0} defaultValue={sel.duration_min ?? ""} /></div>
              </div>
              <label className="f" htmlFor="lv">Bunny video ID</label>
              <div className="drop" style={{ textAlign: "left" }}>
                {embed ? <div className="vid" style={{ marginBottom: 12 }}><iframe src={embed} title="Preview" allowFullScreen /></div> : null}
                <input id="lv" name="bunny_video_id" defaultValue={sel.bunny_video_id || ""} placeholder="e.g. 3f2a9c1e-7b8d-4c1a-9e2f-1a2b3c4d5e6f" />
                <div className="hint">Upload the video in Bunny Stream (Video Library → Upload), then copy its Video ID here and save.</div>
              </div>
              <label className="f" htmlFor="ln">Lesson text</label>
              <textarea id="ln" name="content" defaultValue={sel.content || ""} placeholder="Key steps, app names, tips…" />
              <label className="switch" style={{ marginTop: 16 }}><input type="checkbox" name="is_preview" defaultChecked={sel.is_preview} /> Free preview (visitors can watch before buying)</label>
              <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
                <button className="btn pri">Save lesson</button>
              </div>
            </form>
          ) : (
            <div className="empty">Add your first lesson from the curriculum.</div>
          )}
          {sel && (
            <form action={deleteLesson} style={{ marginTop: 10, textAlign: "right" }}>
              <input type="hidden" name="course_id" value={id} /><input type="hidden" name="id" value={sel.id} />
              <button className="btn sm red">Delete this lesson</button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
