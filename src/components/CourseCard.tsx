import Link from "next/link";
import Cover from "./Cover";
import { naira, plural, type Course } from "@/lib/format";

export default function CourseCard({ c, lessons, mins, pct, owned }: { c: Course; lessons: number; mins: number; pct?: number; owned?: boolean }) {
  const href = `/courses/${c.slug}`;
  return (
    <div className="card">
      <Link className="cover" href={href}><Cover c={c} lessons={lessons} /></Link>
      <div className="b">
        <Link className="t" href={href}>{c.title}</Link>
        <span className="s">{c.level ? `${c.level} · ` : ""}{plural(lessons, "lesson")}{mins ? ` · ${mins} min` : ""}</span>
        {!!pct && <div className="pbar"><i style={{ width: `${pct}%` }} /></div>}
      </div>
      <div className="ft">
        <span style={{ color: "var(--soft)", fontWeight: owned ? 500 : 700 }}>
          {pct === 100 ? <span className="status pub"><i />Completed</span> : owned ? (pct ? `${pct}% complete` : "Enrolled") : c.price_kobo > 0 ? <span style={{ color: "var(--ink)" }}>{naira(c.price_kobo)}</span> : "Free"}
        </span>
        <Link className="btn sm" href={href}>View course</Link>
      </div>
    </div>
  );
}
