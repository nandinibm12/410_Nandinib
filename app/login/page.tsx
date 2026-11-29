"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter(); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setBusy(true); setError(""); const form = new FormData(e.currentTarget);
    const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.get("email"), password: form.get("password") }) });
    const data = await response.json(); setBusy(false); if (!response.ok) return setError(data.error || "Sign in failed."); router.push("/events"); router.refresh();
  }
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}><p className="eyebrow">WELCOME BACK</p><h1>Sign in<span className="brand-dot">.</span></h1><p className="muted">Pick up where your next experience begins.</p>{error && <p className="alert">{error}</p>}<label>Email address<input name="email" type="email" required autoComplete="email"/></label><label>Password<input name="password" type="password" required autoComplete="current-password"/></label><button className="button button-dark full-width" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button><p className="auth-switch">New here? <Link href="/register">Create an account</Link></p></form></main>;
}
