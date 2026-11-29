"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type User = { name: string; role: string } | null;

export function Navbar() {
  const [user, setUser] = useState<User>(null);
  useEffect(() => { fetch("/api/auth/me").then((r) => r.ok ? r.json() : null).then((d) => setUser(d?.user ?? null)).catch(() => setUser(null)); }, []);
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.location.href = "/";
  }
  return <header className="nav-wrap"><nav className="nav container">
    <Link href="/" className="brand"><span className="brand-mark">G</span> gather<span className="brand-dot">.</span></Link>
    <div className="nav-links"><Link href="/events">Explore</Link>{user?.role === "ADMIN" && <Link href="/admin/events">Admin</Link>}
      {user ? <><span className="nav-user">{user.name}</span><button className="link-button" onClick={logout}>Sign out</button></> : <><Link href="/login">Sign in</Link><Link className="nav-cta" href="/register">Get started</Link></>}
    </div>
  </nav></header>;
}
