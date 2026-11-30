import Link from "next/link";
import CourseCard from "@/components/CourseCard";
import { heroArt } from "@/components/heroArt";
import { IconArrow, IconAward, IconBars, IconCheck, IconClock, IconDevice, IconLayers, IconLoop } from "@/components/Icons";
import { learnerState, listCourses, pctOf } from "@/lib/catalog";
import { getSession } from "@/lib/session";
import { naira } from "@/lib/format";

export const dynamic = "force-dynamic";

const TOPICS = [
  ["Navigate SAP with confidence", "Find your way around Fiori apps, saved views, filters and exporting reports.", <IconDevice key="a" />],
  ["Create and maintain master data", "Assets, suppliers, customers and G/L accounts set up correctly the first time.", <IconLayers key="b" />],
  ["Post and correct documents", "Acquisitions, invoices, credit memos, reversals and value corrections.", <IconCheck key="c" />],
  ["Run the periodic jobs", "Depreciation runs, payment runs and the checks that keep them clean.", <IconLoop key="d" />],
  ["Close the month and year", "The closing steps finance teams rely on, and the reports that prove them.", <IconClock key="e" />],
  ["Support your colleagues", "Triage issues, find the cause fast and log clear tickets as a super user.", <IconAward key="f" />],
] as const;

const FAQ = [
  ["How do I pay?", "Each course is a one-time payment through Paystack. You can pay by card, bank transfer or USSD in naira."],
  ["Is it a subscription?", "No. You pay once per course and keep access for life, including any updates to that course."],
  ["Can I try before I buy?", "Yes. Lessons marked as free preview on each course page can be watched before you pay."],
  ["Do I need access to an SAP system?", "No. You can follow every lesson by watching. If you have a training or sandbox system, practising alongside the videos helps it stick."],
  ["Do I get a certificate?", "Yes. When you complete every lesson in a course, your certificate appears in My learning."],
];

export default async function Home() {
  const [courses, s] = await Promise.all([listCourses(), getSession()]);
  const st = await learnerState(s?.userId || null);
  const prices = courses.map((c) => c.price_kobo).filter((p) => p > 0);
  const from = prices.length ? Math.min(...prices) : 0;
  const first = courses[0];
  return (
    <>
      <div className="herowrap">
        <div className="sw">
          <div className="hero">
            <div>
              <span className="eyebrow">Online SAP S/4HANA courses</span>
              <h1>Learn SAP the way it’s used at work</h1>
              <p className="lead">
                Practical, step-by-step lessons for business users and super users. Every screen and field explained, taken from real
                implementation and post-go-live support work.
              </p>
              <div className="cta">
                <Link className="btn pri" href="/courses">Browse courses <IconArrow /></Link>
                {first && <Link className="btn" href={`/courses/${first.slug}`}>See a course</Link>}
              </div>
              <div className="facts">
                <div><IconDevice /><span><b>Online, self-paced</b>Learn on any device</span></div>
                <div><IconBars /><span><b>Beginner to intermediate</b>Clear, step-by-step</span></div>
                <div><IconAward /><span><b>Certificates</b>When you finish</span></div>
              </div>
            </div>
            <div dangerouslySetInnerHTML={{ __html: heroArt }} />
          </div>
        </div>
      </div>

      <div className="band">
        <div className="sw">
          <div className="bh">
            <div><h2>What you’ll learn</h2><p>A practical path from finding your way around SAP to running and closing the books with confidence.</p></div>
            <Link className="btn" href="/courses">View all courses <IconArrow /></Link>
          </div>
          <div className="feat">
            {TOPICS.map(([t, d, ic], i) => (
              <div className="f" key={t}><span className="ic">{ic}</span><div className="n" style={{ marginTop: 14 }}>0{i + 1}</div><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
        </div>
      </div>

      <div className="band wash">
        <div className="sw">
          <div className="bh"><div><h2>Courses</h2><p>{courses.length} {courses.length === 1 ? "course" : "courses"} available</p></div></div>
          {courses.length ? (
            <div className="grid ccards">
              {courses.slice(0, 6).map((c) => (
                <CourseCard key={c.id} c={c} lessons={c.lessonCount} mins={c.mins} owned={st.owned.has(c.id)} pct={pctOf(c.lessonIds, st.done)} />
              ))}
            </div>
          ) : (
            <div className="empty">Courses are coming soon.</div>
          )}
        </div>
      </div>

      <div className="band">
        <div className="sw">
          <div className="access">
            <div>
              <h2>Pay once, keep it for life</h2>
              <ul>
                {["Every lesson in the course, on any device", "Step-by-step video walkthroughs", "Certificate when you finish", "Future updates to the course included"].map((x) => (
                  <li key={x}><IconCheck />{x}</li>
                ))}
              </ul>
            </div>
            <div className="box2">
              <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.75, marginBottom: 10 }}>Courses from</div>
              <div className="price">{from ? naira(from) : "—"}</div>
              <div style={{ opacity: 0.75, fontSize: 14, marginTop: 8 }}>One-time payment · Card, transfer or USSD</div>
              <Link className="btn" href="/courses">Browse courses <IconArrow /></Link>
            </div>
          </div>
        </div>
      </div>

      <div className="band">
        <div className="sw">
          <div className="bh"><div><h2>Who it’s for</h2></div></div>
          <div className="who">
            <div><h3>Business users</h3><p>Accountants, AP and AR officers and procurement staff who use SAP every day and want to work faster with fewer errors.</p></div>
            <div><h3>Super users</h3><p>The go-to people in each department who support colleagues, test changes and log issues after go-live.</p></div>
            <div><h3>New to SAP</h3><p>Graduates, new hires and career changers joining companies that run S/4HANA, who need to get productive quickly.</p></div>
          </div>
        </div>
      </div>

      <div className="band wash">
        <div className="sw" style={{ maxWidth: 860 }}>
          <div className="bh"><div><h2>Questions</h2></div></div>
          {FAQ.map(([q, a]) => (
            <details className="faq" key={q}><summary>{q}</summary><p>{a}</p></details>
          ))}
        </div>
      </div>
    </>
  );
}
