import Link from "next/link";
import CourseCard from "@/components/CourseCard";
import { learnerState, listCourses, pctOf } from "@/lib/catalog";
import { requireUser } from "@/lib/session";

export const metadata = { title: "My learning" };
export const dynamic = "force-dynamic";

export default async function MyLearning({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const sp = await searchParams;
  const s = await requireUser("/my-learning");
  const [all, st] = await Promise.all([listCourses(true), learnerState(s.userId)]);
  const mine = all.filter((c) => st.owned.has(c.id)).map((c) => ({ c, p: pctOf(c.lessonIds, st.done) }));
  const prog = mine.filter((x) => x.p < 100), comp = mine.filter((x) => x.p === 100);
  const tab = sp.tab === "prog" ? "prog" : sp.tab === "comp" ? "comp" : "all";
  const list = tab === "prog" ? prog : tab === "comp" ? comp : mine;
  const T = (k: string, t: string, n: number) => (
    <Link href={`/my-learning${k === "all" ? "" : `?tab=${k}`}`} className={tab === k ? "on" : ""} style={{ padding: "10px 0 12px", fontWeight: 600, fontSize: 14, color: tab === k ? "var(--ink)" : "var(--soft)", borderBottom: `2px solid ${tab === k ? "var(--blue)" : "transparent"}`, marginBottom: -1, textDecoration: "none", whiteSpace: "nowrap" }}>
      {t}<span className="ct" style={{ color: "var(--faint)", fontWeight: 500, marginLeft: 6 }}>{n}</span>
    </Link>
  );
  return (
    <div className="sw" style={{ paddingTop: 36, paddingBottom: 64 }}>
      <div className="ph"><div><h1>My learning</h1><p style={{ margin: "6px 0 0", color: "var(--soft)" }}>Welcome{s.profile.full_name ? `, ${s.profile.full_name}` : ""}. <Link href="/account">Account settings</Link></p></div></div>
      <div className="tabs">{T("all", "All", mine.length)}{T("prog", "In progress", prog.length)}{T("comp", "Completed", comp.length)}</div>
      {!list.length ? (
        <div className="empty">{mine.length ? "Nothing here yet." : <>You haven’t enrolled in a course yet. <Link href="/courses">Browse courses</Link></>}</div>
      ) : (
        <div className="grid ccards">{list.map(({ c, p }) => <CourseCard key={c.id} c={c} lessons={c.lessonCount} mins={c.mins} owned pct={p} />)}</div>
      )}
    </div>
  );
}
