export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "EUPHRATES Academy";

export function naira(kobo: number | null | undefined) {
  return "₦" + Math.round((kobo || 0) / 100).toLocaleString("en-NG");
}

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export const lines = (t: string | null | undefined) =>
  String(t || "")
    .split(/\n+/)
    .map((x) => x.trim())
    .filter(Boolean);

export const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

export type Course = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  outcomes: string | null;
  for_who: string | null;
  requirements: string | null;
  level: string | null;
  audience: string | null;
  cover_title: string | null;
  cover_tag: string | null;
  cover_url: string | null;
  price_kobo: number;
  published: boolean;
  position: number;
};

export type Lesson = {
  id: string;
  course_id: string;
  position: number;
  section: string | null;
  title: string;
  bunny_video_id: string | null;
  duration_min: number | null;
  content: string | null;
  is_preview: boolean;
};

export function chapters(ls: Pick<Lesson, "section">[]) {
  const out: { name: string; items: typeof ls }[] = [];
  for (const l of ls) {
    const name = l.section || "Lessons";
    const last = out[out.length - 1];
    if (last && last.name === name) last.items.push(l);
    else out.push({ name, items: [l] });
  }
  return out;
}

export const minutes = (ls: { duration_min: number | null }[]) => ls.reduce((n, l) => n + (l.duration_min || 0), 0);
