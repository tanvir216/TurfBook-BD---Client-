"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/Toast";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    await logout();
    setMenuOpen(false);
    toast.success("Logged out successfully");
    router.push("/");
  }

  const linkClass = (href) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      pathname === href ? "bg-emerald-50 text-emerald-700" : "text-gray-700 hover:bg-gray-100"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-lg font-black text-white">T</span>
          <span className="text-lg font-extrabold tracking-tight text-gray-900">
            TurfBook <span className="text-emerald-600">BD</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/" className={linkClass("/")}>Home</Link>
          <Link href="/turfs" className={linkClass("/turfs")}>Find a Turf</Link>
          {user && <Link href="/dashboard" className={linkClass("/dashboard")}>Dashboard</Link>}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {loading ? (
            <span className="text-sm text-gray-400">Loading…</span>
          ) : user ? (
            <>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-emerald-700">
                {user.name} · {user.role}
              </span>
              <button onClick={handleLogout} className="btn-secondary !px-4 !py-2">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-secondary !px-4 !py-2">Login</Link>
              <Link href="/register" className="btn-primary !px-4 !py-2">Register</Link>
            </>
          )}
        </div>

        <button
          className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 md:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle menu"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-gray-100 px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <Link href="/" className={linkClass("/")} onClick={() => setMenuOpen(false)}>Home</Link>
            <Link href="/turfs" className={linkClass("/turfs")} onClick={() => setMenuOpen(false)}>Find a Turf</Link>
            {user ? (
              <>
                <Link href="/dashboard" className={linkClass("/dashboard")} onClick={() => setMenuOpen(false)}>
                  Dashboard ({user.role})
                </Link>
                <button onClick={handleLogout} className="btn-secondary mt-2">Logout</button>
              </>
            ) : (
              <div className="mt-2 flex gap-2">
                <Link href="/login" className="btn-secondary flex-1" onClick={() => setMenuOpen(false)}>Login</Link>
                <Link href="/register" className="btn-primary flex-1" onClick={() => setMenuOpen(false)}>Register</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
