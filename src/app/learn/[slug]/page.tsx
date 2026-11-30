import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { courseBySlug, learnerState } from "@/lib/catalog";

// Opens the first lesson the learner hasn't finished.
export default async function LearnIndex({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await requireUser(`/learn/${slug}`);
  const d = await courseBySlug(slug);
  if (!d) notFound();
  if (!d.lessons.length) redirect(`/courses/${slug}`);
  const st = await learnerState(s.userId);
  if (!st.owned.has(d.course.id) && s.profile.role !== "admin") redirect(`/courses/${slug}`);
  const next = d.lessons.find((l) => !st.done.has(l.id)) || d.lessons[0];
  redirect(`/learn/${slug}/${next.id}`);
}
