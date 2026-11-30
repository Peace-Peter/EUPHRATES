import "server-only";
import { adminDb } from "./supabase/admin";
import type { Course, Lesson } from "./format";

export type CourseRow = Course & { lessonCount: number; mins: number; lessonIds: string[] };

// Courses with lesson counts. Admins pass all=true to include drafts.
export async function listCourses(all = false): Promise<CourseRow[]> {
  const db = adminDb();
  let q = db.from("courses").select("*, lessons(id, duration_min)").order("position").order("created_at");
  if (!all) q = q.eq("published", true);
  const { data } = await q;
  return (data || []).map((c) => {
    const ls = (c.lessons || []) as { id: string; duration_min: number | null }[];
    const { lessons: _omit, ...rest } = c;
    void _omit;
    return { ...(rest as Course), lessonCount: ls.length, mins: ls.reduce((n, l) => n + (l.duration_min || 0), 0), lessonIds: ls.map((l) => l.id) };
  });
}

// What one learner owns and has finished.
export async function learnerState(userId: string | null) {
  if (!userId) return { owned: new Set<string>(), done: new Set<string>() };
  const db = adminDb();
  const [{ data: en }, { data: pr }] = await Promise.all([
    db.from("enrollments").select("course_id").eq("user_id", userId),
    db.from("lesson_progress").select("lesson_id").eq("user_id", userId),
  ]);
  return { owned: new Set((en || []).map((e) => e.course_id as string)), done: new Set((pr || []).map((p) => p.lesson_id as string)) };
}

export const pctOf = (ids: string[], done: Set<string>) => (ids.length ? Math.round((ids.filter((i) => done.has(i)).length / ids.length) * 100) : 0);

export async function courseBySlug(slug: string) {
  const db = adminDb();
  const { data: course } = await db.from("courses").select("*").eq("slug", slug).maybeSingle();
  if (!course) return null;
  const { data: lessons } = await db.from("lessons").select("*").eq("course_id", course.id).order("position");
  return { course: course as Course, lessons: (lessons || []) as Lesson[] };
}
