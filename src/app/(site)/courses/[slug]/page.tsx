import Link from "next/link";
import { notFound } from "next/navigation";
import Cover from "@/components/Cover";
import { IconArrow, IconAward, IconCheck, IconChev, IconClock, IconDevice, IconLayers, IconLock, IconPlay, IconText } from "@/components/Icons";
import { courseBySlug, learnerState, pctOf } from "@/lib/catalog";
import { getSession } from "@/lib/session";
import { startCheckout } from "@/lib/checkout";
import { chapters, lines, minutes, naira, plural } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const d = await courseBySlug((await params).slug);
  return { title: d?.course.title || "Course", description: d?.course.subtitle || undefined };
}

export default async function CoursePage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ error?: string }> }) {
  const { slug } = await params;
  const sp = await searchParams;
  const d = await courseBySlug(slug);
  const s = await getSession();
  const isAdmin = s?.profile.role === "admin";
  if (!d || (!d.course.published && !isAdmin)) notFound();
  const { course: c, lessons: ls } = d;
  const st = await learnerState(s?.userId || null);
  const owned = st.owned.has(c.id) || isAdmin;
  const p = pctOf(ls.map((l) => l.id), st.done);
  const doneCount = ls.filter((l) => st.done.has(l.id)).length;
  const chs = chapters(ls);
  const mins = minutes(ls);
  const vids = ls.filter((l) => l.bunny_video_id).length;
  const previews = ls.filter((l) => l.is_preview);
  const out = lines(c.outcomes), who = lines(c.for_who), req = lines(c.requirements);
  const paid = c.price_kobo > 0;

  const primary = owned ? (
    <Link className="btn pri" href={`/learn/${c.slug}`}>{p === 100 ? "Review course" : doneCount ? "Continue learning" : "Start course"} <IconArrow /></Link>
  ) : (
    <form action={startCheckout} className="inline">
      <input type="hidden" name="course_id" value={c.id} />
      <button className="btn pri">{paid ? `Buy course · ${naira(c.price_kobo)}` : "Enrol for free"} <IconArrow /></button>
    </form>
  );

  return (
    <>
      <div className="chero">
        <div className="sw">
          <div>
            <div className="crumbs"><Link href="/courses">Courses</Link><span>/</span><span>{c.title}</span></div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
              {c.level && <span className="eyebrow" style={{ margin: 0 }}>{c.level}</span>}
              {c.audience && <span className="eyebrow" style={{ margin: 0 }}>{c.audience}</span>}
              {!c.published && <span className="eyebrow" style={{ margin: 0 }}>Draft</span>}
            </div>
            <h1>{c.title}</h1>
            <p className="sub">{c.subtitle}</p>
            <div className="meta">
              <span><IconLayers />{plural(ls.length, "lesson")}</span>
              {mins > 0 && <span><IconClock />{mins} min total</span>}
              <span><IconAward />Certificate</span>
            </div>
            {sp.error && <div className="notice bad" style={{ marginTop: 18 }}>Payment could not start: {sp.error}</div>}
            <div className="cta" style={{ marginTop: 24 }}>
              {primary}
              {!owned && previews[0] && <Link className="btn" href={`/learn/${c.slug}/${previews[0].id}`}>Watch free preview</Link>}
              {owned && p > 0 && <span style={{ alignSelf: "center", color: "var(--soft)", fontSize: 14 }}>{p}% complete</span>}
            </div>
          </div>
          <div className="cover"><Cover c={c} lessons={ls.length} /></div>
        </div>
      </div>

      <div className="sw cbody">
        <div>
          {out.length > 0 && (
            <section><h2>What you’ll learn</h2><div className="learn">{out.map((x) => <div key={x}><IconCheck /><span>{x}</span></div>)}</div></section>
          )}
          {c.description && (
            <section><h2>About this course</h2>{lines(c.description).map((x) => <p key={x}>{x}</p>)}</section>
          )}
          <section>
            <h2>Curriculum</h2>
            <p style={{ color: "var(--soft)", fontSize: 14, margin: "-6px 0 14px" }}>
              {plural(chs.length, "chapter")} · {plural(ls.length, "lesson")}{mins ? ` · ${mins} min` : ""}
            </p>
            <div className="acc">
              {chs.map((ch, k) => {
                const m = minutes(ch.items as typeof ls);
                return (
                  <details key={ch.name + k} open={k === 0}>
                    <summary><IconChev /><span>{ch.name}</span><span className="k">{plural(ch.items.length, "lesson")}{m ? ` · ${m} min` : ""}</span></summary>
                    {(ch.items as typeof ls).map((l) => (
                      <div className="r" key={l.id}>
                        {l.bunny_video_id ? <IconPlay /> : <IconText />}
                        <span>{l.title}</span>
                        <span className="k">
                          {l.is_preview && !owned ? <Link href={`/learn/${c.slug}/${l.id}`} style={{ color: "var(--blue)", fontWeight: 600 }}>Preview</Link> : !owned ? <IconLock /> : null}
                          {l.duration_min ? ` ${l.duration_min} min` : ""}
                        </span>
                      </div>
                    ))}
                  </details>
                );
              })}
              {!ls.length && <div className="r">Lessons coming soon.</div>}
            </div>
          </section>
          {who.length > 0 && <section><h2>Who this course is for</h2><ul className="bul">{who.map((x) => <li key={x}>{x}</li>)}</ul></section>}
          {req.length > 0 && <section><h2>Requirements</h2><ul className="bul">{req.map((x) => <li key={x}>{x}</li>)}</ul></section>}
        </div>

        <aside className="buy">
          {owned ? (
            <>
              <div className="price" style={{ fontSize: 22 }}>You own this course</div>
              <div className="pbar" style={{ marginTop: 14 }}><i style={{ width: `${p}%` }} /></div>
              <div style={{ fontSize: 13, color: "var(--soft)", marginTop: 6 }}>{doneCount} of {ls.length} lessons done</div>
              <Link className="btn pri" href={`/learn/${c.slug}`}>{doneCount ? "Continue learning" : "Start course"}</Link>
              {p === 100 && <Link className="btn" href={`/certificate/${c.slug}`} style={{ marginTop: 8 }}>View certificate</Link>}
            </>
          ) : (
            <>
              <div className="price">{paid ? naira(c.price_kobo) : "Free"}</div>
              <div style={{ color: "var(--soft)", fontSize: 14 }}>One-time payment · Lifetime access</div>
              <form action={startCheckout}>
                <input type="hidden" name="course_id" value={c.id} />
                <button className="btn pri">{paid ? "Buy course" : "Enrol for free"}</button>
              </form>
              {!s && <p style={{ fontSize: 13, color: "var(--faint)", margin: "10px 0 0" }}>You’ll create a free account first.</p>}
              {paid && <p style={{ fontSize: 13, color: "var(--faint)", margin: "8px 0 0" }}>Pay by card, bank transfer or USSD via Paystack.</p>}
            </>
          )}
          <div style={{ fontWeight: 600, fontSize: 14, marginTop: 22 }}>This course includes</div>
          <ul>
            {vids > 0 && <li><IconPlay />{plural(vids, "video lesson")}</li>}
            <li><IconLayers />{plural(ls.length, "lesson")} in {plural(chs.length, "chapter")}</li>
            {mins > 0 && <li><IconClock />{mins} minutes of learning</li>}
            <li><IconAward />Certificate of completion</li>
            <li><IconDevice />Watch on any device</li>
          </ul>
        </aside>
      </div>
    </>
  );
}
