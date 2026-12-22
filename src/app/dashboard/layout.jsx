"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { LoadingState } from "@/components/States";

// Each role sees its own menu. (This is only UX — the server's verifyRole
// middleware is what actually protects each API.)
const MENUS = {
  player: [
    { href: "/dashboard", label: "Overview", icon: "📊" },
    { href: "/dashboard/my-bookings", label: "My Bookings", icon: "🎟️" },
    { href: "/turfs", label: "Find a Turf", icon: "🏟️" },
  ],
  owner: [
    { href: "/dashboard", label: "Overview", icon: "📊" },
    { href: "/dashboard/my-turfs", label: "My Turfs", icon: "🏟️" },
    { href: "/dashboard/my-turfs/new", label: "Add New Turf", icon: "➕" },
    { href: "/dashboard/booking-requests", label: "Booking Requests", icon: "📥" },
  ],
  admin: [
    { href: "/dashboard", label: "Overview", icon: "📊" },
    { href: "/dashboard/users", label: "All Users", icon: "👥" },
    { href: "/dashboard/all-bookings", label: "All Bookings", icon: "🎟️" },
    { href: "/dashboard/payments", label: "Payments", icon: "💳" },
    { href: "/dashboard/my-turfs", label: "All Turfs", icon: "🏟️" },
  ],
};

export default function DashboardLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Private route guard (client-side). While the auth check is running we
  // show a loading state, so reloading a dashboard page never breaks or
  // flashes the login page. Guests are sent to login and back here after.
  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [loading, user, pathname, router]);

  if (loading) return <LoadingState message="Checking your session…" />;
  if (!user) return <LoadingState message="Redirecting to login…" />;

  const menu = MENUS[user.role] || MENUS.player;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="card h-fit p-4 lg:sticky lg:top-24">
          <div className="border-b border-gray-100 pb-4">
            <p className="font-extrabold text-gray-900">{user.name}</p>
            <p className="truncate text-xs text-gray-500">{user.email}</p>
            <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold capitalize text-emerald-700">
              {user.role} dashboard
            </span>
          </div>
          <nav className="mt-3 flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {menu.map((item) => {
              const isActive =
                item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href + item.label}
                  href={item.href}
                  className={`whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive ? "bg-emerald-600 text-white" : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {item.icon} {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <section className="min-w-0">{children}</section>
      </div>
    </div>
  );
}
