import type { Course } from "@/lib/format";

const PAL: [string, string, string][] = [
  ["#e9e8fd", "#d8d5fb", "#3730a3"],
  ["#e2eefc", "#cde0fa", "#1d4f91"],
  ["#def3ee", "#c4e8de", "#0f6650"],
  ["#fcefe4", "#f8dcc5", "#934614"],
];

// Course cover: the uploaded image if there is one, otherwise a generated tinted cover.
export default function Cover({ c, lessons = 3 }: { c: Pick<Course, "title" | "position" | "cover_url" | "cover_title" | "cover_tag">; lessons?: number }) {
  if (c.cover_url && c.cover_url.startsWith("https://")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt="" src={c.cover_url} />;
  }
  const [a, b, k] = PAL[Math.abs(c.position || 0) % PAL.length];
  const w = String(c.cover_title || c.title || "").replace(/^SAP\s+(S\/4HANA\s+)?/i, "").split(/\s+/);
  const l1 = w.slice(0, 2).join(" ");
  const l2 = w.slice(2, 4).join(" ") + (w.length > 4 ? "…" : "");
  const n = Math.min(3, Math.max(2, lessons));
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="320" height="180" fill={a} />
      <circle cx="300" cy="0" r="118" fill={b} />
      <circle cx="300" cy="0" r="66" fill={a} opacity=".55" />
      <g transform="translate(204 26)">
        <rect width="96" height="68" rx="7" fill="#fff" />
        <rect width="96" height="13" rx="7" fill={k} opacity=".12" />
        <rect y="6" width="96" height="7" fill={k} opacity=".12" />
        {Array.from({ length: n }, (_, i) => (
          <rect key={i} x="10" y={22 + i * 11} width={[56, 42, 66][i]} height="5" rx="2.5" fill={k} opacity={i === 0 ? 0.85 : 0.2} />
        ))}
        <circle cx="80" cy="53" r="8" fill={k} />
        <path d="M77.5 49l6 4-6 4z" fill="#fff" />
      </g>
      <text x="20" y="34" fontFamily="Inter,sans-serif" fontSize="11" fontWeight="600" fill={k} opacity=".75">{c.cover_tag || "SAP S/4HANA"}</text>
      <text fontFamily="Inter,sans-serif" fontSize="19" fontWeight="700" fill={k}>
        <tspan x="20" y={l2 ? 136 : 156}>{l1}</tspan>
        {l2 && <tspan x="20" y="160">{l2}</tspan>}
      </text>
    </svg>
  );
}
