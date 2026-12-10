"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type User = { name: string; role: string } | null;

export function Navbar() {
  const [user, setUser] = useState<User>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { fetch("/api/auth/me").then((r) => r.ok ? r.json() : null).then((d) => setUser(d?.user ?? null)).catch(() => setUser(null)); }, []);
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.location.href = "/";
  }
  return <header className="nav-wrap"><nav className="nav container">
    <Link href="/" className="brand"><span className="brand-mark">g</span> gather<span className="brand-dot">.</span></Link>
    <button className="menu-toggle" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)}><span/><span/></button>
    <div className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
      <Link href="/events" onClick={() => setMenuOpen(false)}>Discover</Link>
      <a href="/#idea" onClick={() => setMenuOpen(false)}>Our idea</a>
      {user && <Link href="/admin/events" onClick={() => setMenuOpen(false)}>Create event</Link>}
      {user ? <><span className="nav-user">{user.name}</span><button className="link-button" onClick={logout}>Sign out</button></> : <><Link href="/login" onClick={() => setMenuOpen(false)}>Sign in</Link><Link className="nav-cta" href="/register" onClick={() => setMenuOpen(false)}>Get started <span>↗</span></Link></>}
    </div>
  </nav></header>;
}
