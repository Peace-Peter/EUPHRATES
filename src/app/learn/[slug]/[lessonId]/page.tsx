import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getSession, requireUser } from "@/lib/session";
import { adminDb } from "@/lib/supabase/admin";
import { bunnyEmbedUrl } from "@/lib/bunny";
import { courseBySlug, learnerState } from "@/lib/catalog";
import { chapters, type Lesson } from "@/lib/format";
import { IconBack, IconLock } from "@/components/Icons";

export const dynamic = "force-dynamic";

async function complete(formData: FormData) {
  "use server";
  const slug = String(formData.get("slug"));
  const lessonId = String(formData.get("lesson_id"));
  const nextId = String(formData.get("next_id") || "");
  const s = await requireUser(`/learn/${slug}/${lessonId}`);
  const d = await courseBySlug(slug);
  if (!d || !d.lessons.some((l) => l.id === lessonId)) return;
  const st = await learnerState(s.userId);
  if (!st.owned.has(d.course.id)) return;
  await adminDb().from("lesson_progress").upsert({ user_id: s.userId, lesson_id: lessonId }, { onConflict: "user_id,lesson_id" });
  revalidatePath(`/learn/${slug}`);
  redirect(nextId ? `/learn/${slug}/${nextId}` : `/learn/${slug}/${lessonId}?finished=1`);
}

export default async function LessonPage({ params, searchParams }: { params: Promise<{ slug: string; lessonId: string }>; searchParams: Promise<{ finished?: string }> }) {
  const { slug, lessonId } = await params;
  const sp = await searchParams;
  const d = await courseBySlug(slug);
  if (!d) notFound();
  const { course: c, lessons: ls } = d;
  const i = ls.findIndex((l) => l.id === lessonId);
  if (i < 0) notFound();
  const l = ls[i];
  const s = await getSession();
  const isAdmin = s?.profile.role === "admin";
  if (!c.published && !isAdmin) notFound();
  const st = await learnerState(s?.userId || null);
  const owned = st.owned.has(c.id);
  const canWatch = owned || isAdmin || l.is_preview;
  if (!canWatch) redirect(s ? `/courses/${slug}` : `/login?next=/learn/${slug}/${lessonId}`);

  const done = (x: Lesson) => st.done.has(x.id);
  const doneCount = ls.filter(done).length;
  const p = ls.length ? Math.round((doneCount / ls.length) * 100) : 0;
  const next = ls[i + 1], prev = ls[i - 1];
  const open = (x: Lesson) => owned || isAdmin || x.is_preview;
  const embed = l.bunny_video_id ? bunnyEmbedUrl(l.bunny_video_id) : null;

  return (
    <div className="player">
      <div className="ptop">
        <Link className="btn sm ghost" href={`/courses/${c.slug}`} aria-label="Back to course page"><IconBack /></Link>
        <span className="ttl">{c.title}</span>
        {owned && (
          <span className="ring">
            <svg width="26" height="26" viewBox="0 0 36 36" aria-hidden="true">
              <circle cx="18" cy="18" r="15" fill="none" stroke="var(--line)" strokeWidth="4" />
              <circle cx="18" cy="18" r="15" fill="none" stroke="var(--green)" strokeWidth="4" strokeDasharray={`${((p / 100) * 94.2).toFixed(1)} 94.2`} transform="rotate(-90 18 18)" strokeLinecap="round" />
            </svg>
            {p}% complete
          </span>
        )}
        {owned ? (
          <form action={complete} className="inline">
            <input type="hidden" name="slug" value={c.slug} />
            <input type="hidden" name="lesson_id" value={l.id} />
            <input type="hidden" name="next_id" value={next?.id || ""} />
            <button className="btn pri">{done(l) ? (next ? "Next lesson" : "Completed") : next ? "Complete and continue" : "Complete course"}</button>
          </form>
        ) : !isAdmin ? (
          <Link className="btn pri" href={`/courses/${c.slug}`}>Buy course</Link>
        ) : null}
      </div>
      <div className="pbody">
        <nav className="pside" aria-label="Lessons">
          {chapters(ls).map((ch, k) => (
            <div className="chap" key={ch.name + k}>
              <div className="h">{ch.name}</div>
              {(ch.items as Lesson[]).map((x) =>
                open(x) ? (
                  <Link key={x.id} href={`/learn/${c.slug}/${x.id}`} className={`les ${x.id === l.id ? "on" : ""}`} aria-current={x.id === l.id ? "true" : undefined}>
                    <span className={`ck ${done(x) ? "d" : ""}`}>{done(x) ? "✓" : ""}</span>
                    <span>{x.title}<span className="m">{x.bunny_video_id ? "Video" : "Text"}{x.duration_min ? ` · ${x.duration_min} min` : ""}{!owned && x.is_preview ? " · Free preview" : ""}</span></span>
                  </Link>
                ) : (
                  <div key={x.id} className="les" style={{ cursor: "default", color: "var(--faint)" }}>
                    <IconLock /><span>{x.title}<span className="m">Buy the course to unlock</span></span>
                  </div>
                )
              )}
            </div>
          ))}
        </nav>
        <div className="pmain">
          <div className="inner">
            {sp.finished && p === 100 && (
              <div className="panel" style={{ marginBottom: 20, display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <span><b>Course complete.</b> Your certificate is ready.</span>
                <Link className="btn pri" href={`/certificate/${c.slug}`}>View certificate</Link>
              </div>
            )}
            {embed ? (
              <div className="vid"><iframe src={embed} loading="lazy" allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture" allowFullScreen title={l.title} /></div>
            ) : l.bunny_video_id ? (
              <div className="vid">Video setup is not finished. Add your Bunny details to the site settings.</div>
            ) : null}
            <p style={{ margin: `${l.bunny_video_id ? 22 : 0}px 0 6px`, fontSize: 13, color: "var(--soft)", fontWeight: 600 }}>{l.section || "Lessons"} · Lesson {i + 1} of {ls.length}</p>
            <h1>{l.title}</h1>
            <div style={{ marginTop: 14 }}>
              {String(l.content || "").split(/\n+/).filter(Boolean).map((t, k) => <p key={k}>{t}</p>)}
              {!l.content && !l.bunny_video_id && <p style={{ color: "var(--soft)" }}>Content for this lesson is coming soon.</p>}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginTop: 28, paddingTop: 18, borderTop: "1px solid var(--line)", flexWrap: "wrap" }}>
              {prev && open(prev) ? <Link className="btn" href={`/learn/${c.slug}/${prev.id}`}><IconBack />Previous</Link> : <span />}
              {next && open(next) && <Link className="btn" href={`/learn/${c.slug}/${next.id}`}>Next</Link>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
