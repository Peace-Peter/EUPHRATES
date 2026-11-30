import "server-only";
import { adminDb } from "./supabase/admin";
import type { Course, Lesson } from "./format";

export async function courseWithLessons(slug: string) {
  const db = adminDb();
  const { data: course } = await db.from("courses").select("*").eq("slug", slug).maybeSingle();
  if (!course) return null;
  const { data: lessons } = await db.from("lessons").select("*").eq("course_id", course.id).order("position");
  return { course: course as Course, lessons: (lessons || []) as Lesson[] };
}

export async function isEnrolled(userId: string, courseId: string) {
  const { data } = await adminDb().from("enrollments").select("id").eq("user_id", userId).eq("course_id", courseId).maybeSingle();
  return !!data;
}

export async function completedLessonIds(userId: string, lessonIds: string[]) {
  if (!lessonIds.length) return new Set<string>();
  const { data } = await adminDb().from("lesson_progress").select("lesson_id").eq("user_id", userId).in("lesson_id", lessonIds);
  return new Set((data || []).map((r) => r.lesson_id as string));
}
