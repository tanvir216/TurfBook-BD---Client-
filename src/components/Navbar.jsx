"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/Toast";

function LogoMark() {
  return (
    <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-volt-400">
      <span className="absolute h-7 w-7 rounded-full border-2 border-ink-900" />
      <span className="absolute h-full w-0.5 bg-ink-900" />
      <span className="relative h-2 w-2 rounded-full bg-ember-500" />
    </span>
  );
}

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
    `rounded-full px-4 py-2 text-sm font-bold uppercase tracking-wide transition ${
      pathname === href || (href !== "/" && pathname.startsWith(href))
        ? "bg-volt-400 text-ink-900"
        : "text-cream-100/80 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink-950/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <LogoMark />
          <span className="leading-none">
            <span className="display block text-lg text-white">
              TurfBook <span className="text-volt-400">BD</span>
            </span>
            <span className="mt-1 block text-[10px] font-extrabold uppercase tracking-[0.28em] text-cream-100/50">
              Night League Dhaka
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/" className={linkClass("/")}>
            Home
          </Link>
          <Link href="/turfs" className={linkClass("/turfs")}>
            Find a Turf
          </Link>
          {user && (
            <Link href="/dashboard" className={linkClass("/dashboard")}>
              Dashboard
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {loading ? (
            <span className="text-sm text-cream-100/50">Loading…</span>
          ) : user ? (
            <>
              <Link
                href="/dashboard"
                title="Go to my account"
                className="max-w-44 truncate rounded-full border border-volt-400/40 bg-volt-400/10 px-3 py-1.5 text-xs font-bold capitalize text-volt-300 transition hover:border-volt-400 hover:bg-volt-400 hover:text-ink-900"
              >
                {user.name} · {user.role}
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-full border border-white/25 px-4 py-2 text-sm font-bold text-white transition hover:border-ember-400 hover:text-ember-400"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full border border-white/25 px-4 py-2 text-sm font-bold text-white transition hover:border-volt-400 hover:text-volt-300"
              >
                Login
              </Link>
              <Link href="/register" className="btn-primary !px-4 !py-2">
                Register
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-full border border-white/20 p-2.5 text-white transition hover:border-volt-400 md:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle menu"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-white/10 bg-ink-950 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            <Link
              href="/"
              className={linkClass("/")}
              onClick={() => setMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/turfs"
              className={linkClass("/turfs")}
              onClick={() => setMenuOpen(false)}
            >
              Find a Turf
            </Link>
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className={linkClass("/dashboard")}
                  onClick={() => setMenuOpen(false)}
                >
                  {user.name} · {user.role}
                </Link>
                <Link
                  href="/dashboard"
                  className={linkClass("/dashboard")}
                  onClick={() => setMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="mt-2 rounded-full border border-white/25 px-4 py-2.5 text-sm font-bold text-white"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="mt-2 flex gap-2">
                <Link
                  href="/login"
                  className="flex-1 rounded-full border border-white/25 px-4 py-2.5 text-center text-sm font-bold text-white"
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="btn-primary flex-1"
                  onClick={() => setMenuOpen(false)}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
