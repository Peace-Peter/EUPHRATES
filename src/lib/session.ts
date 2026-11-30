import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import { adminDb } from "./supabase/admin";

export type Profile = { id: string; email: string; full_name: string | null; role: "student" | "admin" };

export const getSession = cache(async (): Promise<{ userId: string; email: string; profile: Profile } | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const db = adminDb();
  let { data: profile } = await db.from("profiles").select("id,email,full_name,role").eq("id", data.user.id).maybeSingle();
  if (!profile) {
    // Safety net in case the signup trigger was not installed yet.
    const email = (data.user.email || "").toLowerCase();
    const full_name = (data.user.user_metadata?.full_name as string) || "";
    await db.from("profiles").upsert({ id: data.user.id, email, full_name });
    profile = { id: data.user.id, email, full_name, role: "student" };
  }
  return { userId: data.user.id, email: profile.email, profile: profile as Profile };
});

export async function requireUser(next = "/my-learning") {
  const s = await getSession();
  if (!s) redirect(`/login?next=${encodeURIComponent(next)}`);
  return s;
}

export async function requireAdmin() {
  const s = await requireUser("/admin");
  if (s.profile.role !== "admin") redirect("/my-learning");
  return s;
}
