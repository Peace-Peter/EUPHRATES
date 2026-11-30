import Link from "next/link";
import { requireAdmin } from "@/lib/session";
import { Logo } from "@/components/Icons";
import AdminNav from "./AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const s = await requireAdmin();
  return (
    <div className="shell">
      <aside className="side">
        <Link className="brand" href="/admin"><Logo /><span>EUPHRATES ACADEMY</span></Link>
        <AdminNav />
        <div className="foot"><b>{s.profile.full_name || s.email}</b>Administrator</div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
