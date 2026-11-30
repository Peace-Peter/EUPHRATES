"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLinks({ loggedIn, admin }: { loggedIn: boolean; admin: boolean }) {
  const p = usePathname();
  const on = (h: string) => (h === "/" ? p === "/" : p.startsWith(h)) ? "on" : "";
  return (
    <>
      <Link href="/" className={on("/")}>Home</Link>
      <Link href="/courses" className={on("/courses")}>Courses</Link>
      {loggedIn && <Link href="/my-learning" className={on("/my-learning")}>My learning</Link>}
      {admin && <Link href="/admin">Admin</Link>}
      {loggedIn ? (
        <form action="/auth/signout" method="post" className="inline">
          <button className="btn sm ghost" style={{ marginLeft: 4 }}>Log out</button>
        </form>
      ) : (
        <>
          <Link href="/login">Log in</Link>
          <Link href="/login?mode=signup" className="btn sm pri" style={{ color: "#fff", marginLeft: 4 }}>Sign up</Link>
        </>
      )}
    </>
  );
}
