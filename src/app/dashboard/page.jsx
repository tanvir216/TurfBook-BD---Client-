"use client";

import { useCallback, useEffect, useState } from "react";
import { api, formatBDT } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { LoadingState, ErrorState } from "@/components/States";

// Which stat cards each role sees. Values come from GET /api/dashboard/stats
// (real database counts/totals, calculated per role on the server).
const STAT_CARDS = {
  admin: [
    { key: "totalUsers", label: "Total Users", icon: "👥" },
    { key: "totalTurfs", label: "Total Turfs", icon: "🏟️" },
    { key: "totalBookings", label: "Total Bookings", icon: "🎟️" },
    { key: "totalRevenue", label: "Total Revenue", icon: "💰", money: true },
  ],
  owner: [
    { key: "myTurfs", label: "My Turfs", icon: "🏟️" },
    { key: "totalBookings", label: "Booking Requests", icon: "📥" },
    { key: "pendingRequests", label: "Pending Approval", icon: "⏳" },
    { key: "totalRevenue", label: "Total Earnings", icon: "💰", money: true },
  ],
  player: [
    { key: "totalBookings", label: "Total Bookings", icon: "🎟️" },
    { key: "upcomingBookings", label: "Upcoming Matches", icon: "📅" },
    { key: "completedBookings", label: "Matches Played", icon: "⚽" },
    { key: "totalSpent", label: "Total Spent", icon: "💰", money: true },
  ],
};

const BAR_COLORS = {
  Pending: "bg-amber-400",
  Approved: "bg-emerald-500",
  Completed: "bg-blue-500",
  Cancelled: "bg-red-400",
};

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await api("/api/dashboard/stats"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <LoadingState message="Loading your dashboard…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data || !user) return null;

  const cards = STAT_CARDS[user.role] || STAT_CARDS.player;
  const maxChartValue = Math.max(1, ...data.chart.map((item) => item.value));

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900">
        Welcome, {user.name} 👋
      </h1>
      <p className="mt-1 text-sm capitalize text-gray-500">{user.role} dashboard overview</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.key} className="card p-5">
            <p className="text-2xl">{card.icon}</p>
            <p className="mt-2 text-2xl font-extrabold text-gray-900">
              {card.money ? formatBDT(data.stats[card.key]) : data.stats[card.key] ?? 0}
            </p>
            <p className="text-sm text-gray-500">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Simple CSS bar chart — no chart library needed */}
      <div className="card mt-6 p-6">
        <h2 className="font-bold text-gray-900">Bookings by status</h2>
        <div className="mt-5 space-y-4">
          {data.chart.map((item) => (
            <div key={item.label} className="grid grid-cols-[90px_1fr_32px] items-center gap-3">
              <span className="text-sm font-medium text-gray-600">{item.label}</span>
              <div className="h-5 overflow-hidden rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${BAR_COLORS[item.label] || "bg-emerald-500"}`}
                  style={{ width: `${(item.value / maxChartValue) * 100}%` }}
                />
              </div>
              <span className="text-right text-sm font-bold text-gray-900">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
