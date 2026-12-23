"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { LoadingState } from "@/components/States";

const MENUS = {
  player: [
    { href: "/dashboard", label: "Overview", icon: "📊" },
    { href: "/dashboard/my-bookings", label: "My Bookings", icon: "🎟️" },
    { href: "/dashboard/saved-turfs", label: "Saved Turfs", icon: "♥" },
    { href: "/turfs", label: "Find a Turf", icon: "🏟️" },
  ],
  owner: [
    { href: "/dashboard", label: "Overview", icon: "📊" },
    { href: "/dashboard/my-turfs", label: "My Turfs", icon: "🏟️" },
    { href: "/dashboard/my-turfs/new", label: "Add New Turf", icon: "➕" },
    {
      href: "/dashboard/booking-requests",
      label: "Booking Requests",
      icon: "📥",
    },
    { href: "/dashboard/saved-turfs", label: "Saved Turfs", icon: "♥" },
  ],
  admin: [
    { href: "/dashboard", label: "Overview", icon: "📊" },
    { href: "/dashboard/users", label: "All Users", icon: "👥" },
    { href: "/dashboard/all-bookings", label: "All Bookings", icon: "🎟️" },
    { href: "/dashboard/payments", label: "Payments", icon: "💳" },
    { href: "/dashboard/my-turfs", label: "All Turfs", icon: "🏟️" },
    { href: "/dashboard/saved-turfs", label: "Saved Turfs", icon: "♥" },
  ],
};

export default function DashboardLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [loading, user, pathname, router]);

  if (loading) return <LoadingState message="Checking your session…" />;
  if (!user) return <LoadingState message="Redirecting to login…" />;

  const menu = MENUS[user.role] || MENUS.player;
  const initial = user.name ? user.name.trim().charAt(0).toUpperCase() : "T";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="pitch-art h-fit rounded-[2rem] p-5 text-white shadow-xl lg:sticky lg:top-24">
          <div className="relative">
            <div className="flex items-center gap-3 border-b border-white/15 pb-5">
              <span className="display flex h-12 w-12 shrink-0 rotate-[-3deg] items-center justify-center rounded-2xl bg-volt-400 text-xl text-ink-900">
                {initial}
              </span>
              <div className="min-w-0">
                <p className="truncate font-black text-white">{user.name}</p>
                <p className="truncate text-xs text-cream-100/55">
                  {user.email}
                </p>
              </div>
            </div>
            <span className="sticker mt-4 bg-ember-500 text-white">
              {user.role} dashboard
            </span>
            <nav className="mt-5 flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
              {menu.map((item) => {
                const isActive =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href + item.label}
                    href={item.href}
                    className={`whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold transition ${
                      isActive
                        ? "bg-volt-400 text-ink-900 shadow-lg"
                        : "text-cream-100/75 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {item.icon} {item.label}
                  </Link>
                );
              })}
            </nav>
            <p className="mt-6 hidden border-t border-white/15 pt-4 text-xs leading-relaxed text-cream-100/45 lg:block">
              Floodlights on. Your board, your numbers, your next match.
            </p>
          </div>
        </aside>
        <section className="min-w-0">{children}</section>
      </div>
    </div>
  );
}
