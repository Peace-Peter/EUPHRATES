"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "./session";
import { adminDb } from "./supabase/admin";
import { slugify } from "./format";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const toKobo = (v: string) => {
  const n = parseFloat(v.replace(/[₦,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : 0;
};
const done = (id: string, to?: string) => {
  revalidatePath("/", "layout");
  if (to) redirect(to);
  void id;
};

export async function createCourse() {
  await requireAdmin();
  const db = adminDb();
  const { count } = await db.from("courses").select("id", { count: "exact", head: true });
  const { data } = await db
    .from("courses")
    .insert({ title: "Untitled course", slug: `course-${Date.now().toString(36)}`, published: false, position: (count || 0) + 1 })
    .select("id")
    .single();
  await db.from("lessons").insert({ course_id: data!.id, position: 1, section: "Chapter 1", title: "Introduction" });
  redirect(`/admin/courses/${data!.id}/settings?new=1`);
}

export async function saveCourse(f: FormData) {
  await requireAdmin();
  const id = str(f, "id");
  const db = adminDb();
  const title = str(f, "title") || "Untitled course";
  let slug = slugify(str(f, "slug") || title) || "course";
  const { data: clash } = await db.from("courses").select("id").eq("slug", slug).neq("id", id).maybeSingle();
  if (clash) slug = `${slug}-${Date.now().toString(36)}`;
  const cover = str(f, "cover_url");
  await db
    .from("courses")
    .update({
      title,
      slug,
      subtitle: str(f, "subtitle"),
      description: String(f.get("description") || ""),
      outcomes: String(f.get("outcomes") || ""),
      for_who: String(f.get("for_who") || ""),
      requirements: String(f.get("requirements") || ""),
      level: str(f, "level"),
      audience: str(f, "audience"),
      cover_title: str(f, "cover_title") || null,
      cover_tag: str(f, "cover_tag") || null,
      cover_url: cover.startsWith("https://") ? cover : null,
      price_kobo: toKobo(str(f, "price")),
      position: parseInt(str(f, "position"), 10) || 0,
    })
    .eq("id", id);
  done(id, `/admin/courses/${id}/settings?saved=1`);
}

export async function setPublished(f: FormData) {
  await requireAdmin();
  const id = str(f, "id");
  await adminDb().from("courses").update({ published: str(f, "published") === "1" }).eq("id", id);
  done(id, str(f, "back") || "/admin");
}

export async function deleteCourse(f: FormData) {
  await requireAdmin();
  const id = str(f, "id");
  if (str(f, "confirm") !== "DELETE") redirect(`/admin/courses/${id}/settings?del=1`);
  const db = adminDb();
  const { count } = await db.from("payments").select("reference", { count: "exact", head: true }).eq("course_id", id).eq("status", "success");
  if (count) redirect(`/admin/courses/${id}/settings?del=paid`);
  await db.from("payments").delete().eq("course_id", id);
  await db.from("courses").delete().eq("id", id);
  done(id, "/admin");
}

async function renumber(courseId: string) {
  const db = adminDb();
  const { data } = await db.from("lessons").select("id, position").eq("course_id", courseId).order("position").order("created_at");
  for (const [i, l] of (data || []).entries()) if (l.position !== i + 1) await db.from("lessons").update({ position: i + 1 }).eq("id", l.id);
  return data || [];
}

export async function addLesson(f: FormData) {
  await requireAdmin();
  const courseId = str(f, "course_id");
  const db = adminDb();
  const list = await renumber(courseId);
  const { data: all } = await db.from("lessons").select("id, position, section").eq("course_id", courseId).order("position");
  let chapter = str(f, "section");
  if (str(f, "new_chapter") === "1") {
    const names = new Set((all || []).map((l) => l.section));
    chapter = `Chapter ${names.size + 1}`;
  }
  let at = list.length;
  for (const l of [...(all || [])].reverse()) if (l.section === chapter) { at = l.position; break; }
  for (const l of all || []) if (l.position > at) await db.from("lessons").update({ position: l.position + 1 }).eq("id", l.id);
  const { data } = await db.from("lessons").insert({ course_id: courseId, position: at + 1, section: chapter || "Lessons", title: "New lesson" }).select("id").single();
  done(courseId, `/admin/courses/${courseId}?lesson=${data!.id}`);
}

export async function saveLesson(f: FormData) {
  await requireAdmin();
  const courseId = str(f, "course_id");
  const id = str(f, "id");
  const mins = str(f, "duration_min");
  await adminDb()
    .from("lessons")
    .update({
      title: str(f, "title") || "Untitled lesson",
      section: str(f, "section") || "Lessons",
      duration_min: mins === "" ? null : parseInt(mins, 10) || null,
      bunny_video_id: str(f, "bunny_video_id") || null,
      content: String(f.get("content") || ""),
      is_preview: f.get("is_preview") === "on",
    })
    .eq("id", id)
    .eq("course_id", courseId);
  done(courseId, `/admin/courses/${courseId}?lesson=${id}&saved=1`);
}

export async function moveLesson(f: FormData) {
  await requireAdmin();
  const courseId = str(f, "course_id");
  const id = str(f, "id");
  const dir = parseInt(str(f, "dir"), 10);
  const db = adminDb();
  await renumber(courseId);
  const { data: ls } = await db.from("lessons").select("id, position, section").eq("course_id", courseId).order("position");
  const list = ls || [];
  const i = list.findIndex((l) => l.id === id);
  const j = i + dir;
  if (i >= 0 && j >= 0 && j < list.length) {
    const a = list[i], b = list[j];
    await db.from("lessons").update({ position: b.position, section: b.section }).eq("id", a.id);
    await db.from("lessons").update({ position: a.position }).eq("id", b.id);
  }
  done(courseId, `/admin/courses/${courseId}?lesson=${id}`);
}

export async function deleteLesson(f: FormData) {
  await requireAdmin();
  const courseId = str(f, "course_id");
  await adminDb().from("lessons").delete().eq("id", str(f, "id")).eq("course_id", courseId);
  await renumber(courseId);
  done(courseId, `/admin/courses/${courseId}`);
}

export async function grantAccess(f: FormData) {
  await requireAdmin();
  const email = str(f, "email").toLowerCase();
  const courseId = str(f, "course_id");
  const db = adminDb();
  const { data: p } = await db.from("profiles").select("id").eq("email", email).maybeSingle();
  if (!p) redirect(`/admin/learners?msg=${encodeURIComponent(`${email} has no account yet. Ask them to sign up first.`)}`);
  await db.from("enrollments").upsert({ user_id: p.id, course_id: courseId, source: "manual" }, { onConflict: "user_id,course_id" });
  redirect(`/admin/learners?msg=${encodeURIComponent(`Access given to ${email}.`)}`);
}

export async function revokeAccess(f: FormData) {
  await requireAdmin();
  await adminDb().from("enrollments").delete().eq("id", str(f, "id"));
  revalidatePath("/admin/learners");
}
