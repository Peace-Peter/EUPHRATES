import Link from "next/link";
import { getSession } from "@/lib/session";
import { Logo } from "@/components/Icons";
import NavLinks from "./NavLinks";

// Public site: top menu and footer.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  return (
    <div style={{ background: "var(--card)", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <div className="top">
        <div className="in">
          <Link className="brand" href="/" style={{ padding: 0 }}>
            <Logo />
            <span>EUPHRATES ACADEMY</span>
          </Link>
          <nav>
            <NavLinks loggedIn={!!s} admin={s?.profile.role === "admin"} />
          </nav>
        </div>
      </div>
      <div style={{ flex: 1 }}>{children}</div>
      <footer className="sfoot">
        <div className="sw" style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <span>© {new Date().getFullYear()} EUPHRATES Academy</span>
          <span>Secure payments by Paystack</span>
        </div>
      </footer>
    </div>
  );
}
