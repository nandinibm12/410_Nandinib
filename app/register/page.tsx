"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter(); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setBusy(true); setError(""); const form = new FormData(e.currentTarget);
    const response = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: form.get("name"), email: form.get("email"), password: form.get("password") }) });
    const data = await response.json(); setBusy(false); if (!response.ok) return setError(data.error || "Registration failed."); router.push("/events"); router.refresh();
  }
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}><p className="eyebrow">YOUR NEXT CHAPTER</p><h1>Create account<span className="brand-dot">.</span></h1><p className="muted">One small step towards a good experience.</p>{error && <p className="alert">{error}</p>}<label>Full name<input name="name" required minLength={2} maxLength={80} autoComplete="name"/></label><label>Email address<input name="email" type="email" required autoComplete="email"/></label><label>Password<input name="password" type="password" required minLength={8} autoComplete="new-password"/><small>Use at least 8 characters.</small></label><button className="button button-dark full-width" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button><p className="auth-switch">Already registered? <Link href="/login">Sign in</Link></p></form></main>;
}
