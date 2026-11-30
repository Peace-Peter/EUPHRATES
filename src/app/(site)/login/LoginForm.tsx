"use client";
import { useState } from "react";
import Link from "next/link";
import { browserClient } from "@/lib/supabase/browser";

export default function LoginForm({ next, initialMode }: { next: string; initialMode: "login" | "signup" | "reset" }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const supabase = browserClient();
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name }, emailRedirectTo: redirectTo },
        });
        if (error) throw error;
        if (!data.session) {
          setMsg({ ok: true, text: "Check your email to confirm your account, then log in." });
          return;
        }
      } else if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/account`,
        });
        if (error) throw error;
        setMsg({ ok: true, text: "If that email has an account, a reset link is on its way." });
        return;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      window.location.href = next;
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <h2>{mode === "signup" ? "Create your account" : mode === "reset" ? "Reset your password" : "Log in"}</h2>
      <form onSubmit={submit}>
        {mode === "signup" && (
          <>
            <label className="f">Full name (as it should appear on certificates)</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </>
        )}
        <label className="f">Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        {mode !== "reset" && (
          <>
            <label className="f">Password</label>
            <input type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </>
        )}
        {msg && <div className={`notice ${msg.ok ? "ok" : "bad"}`}>{msg.text}</div>}
        <button className="btn pri" style={{width:"100%",marginTop:18}} disabled={busy}>
          {busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "reset" ? "Send reset link" : "Log in"}
        </button>
      </form>
      <p style={{fontSize:13,color:"var(--soft)",marginTop:16}}>
        {mode === "login" ? (
          <>
            New here?{" "}
            <a href="#" onClick={(e) => (e.preventDefault(), setMode("signup"))}>
              Create an account
            </a>{" "}
            ·{" "}
            <a href="#" onClick={(e) => (e.preventDefault(), setMode("reset"))}>
              Forgot password
            </a>
          </>
        ) : (
          <>
            Have an account?{" "}
            <a href="#" onClick={(e) => (e.preventDefault(), setMode("login"))}>
              Log in
            </a>
          </>
        )}
      </p>
      <p style={{fontSize:13,color:"var(--soft)"}}>
        Bought a course already? Log in with the same email and it appears in{" "}
        <Link href="/my-learning">My learning</Link>.
      </p>
    </div>
  );
}
