import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { adminDb } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export const metadata = { title: "Account" };

async function save(formData: FormData) {
  "use server";
  const s = await requireUser("/account");
  const full_name = String(formData.get("full_name") || "").trim().slice(0, 120);
  const password = String(formData.get("password") || "");
  await adminDb().from("profiles").update({ full_name }).eq("id", s.userId);
  if (password.length >= 8) {
    const supabase = await createClient();
    await supabase.auth.updateUser({ password });
  }
  revalidatePath("/account");
}

export default async function Account() {
  const s = await requireUser("/account");
  return (
    <div className="sw">
      <div className="auth">
        <h2>Your account</h2>
        <p className="muted small">{s.email}</p>
        <form action={save}>
          <label className="f">Full name (used on certificates)</label>
          <input name="full_name" defaultValue={s.profile.full_name || ""} required />
          <label className="f">New password (leave blank to keep current)</label>
          <input name="password" type="password" minLength={8} />
          <button className="btn pri" style={{width:"100%",marginTop:18}}>Save</button>
        </form>
      </div>
    </div>
  );
}
