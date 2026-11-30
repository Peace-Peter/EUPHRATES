import LoginForm from "./LoginForm";

export const metadata = { title: "Log in" };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; mode?: string }> }) {
  const sp = await searchParams;
  const next = sp.next && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/my-learning";
  const mode = sp.mode === "signup" ? "signup" : "login";
  return (
    <div className="sw">
      <LoginForm next={next} initialMode={mode} />
    </div>
  );
}
